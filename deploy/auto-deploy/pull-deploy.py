#!/usr/bin/env python3
"""Auto-deploy frontend di VPS: tarik main terbaru, build image, restart unit.

Syarat di server: SOURCE_DIR adalah checkout git repo ini dengan deploy key
read-only (~/.ssh/cinta-fe-deploy). Deploy hanya jalan bila SHA main di remote
berbeda dari SHA yang tercatat di state; sesudah build, image ID baru dicatat
sebagai digest hasil deploy. Gagal health-check -> rollback ke image sebelumnya.
Jalan sebagai user biasa lewat systemd --user (timer), bukan root.
"""
import fcntl
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

SOURCE_DIR = Path(os.environ.get("CINTA_FE_SOURCE_DIR", "~/Capstone Project/frontend")).expanduser()
STATE_DIR = Path(os.environ.get("CINTA_STATE_DIR", "~/.local/state/cinta-autodeploy")).expanduser()
IMAGE_TAG = os.environ.get("CINTA_FE_IMAGE", "localhost/cinta-laundry-frontend:latest")
BUILD_ARG = os.environ.get("CINTA_FE_BUILD_ARG", "VITE_API_URL=https://backend-cinta.zuxler.my.id")
UNIT = os.environ.get("CINTA_FE_UNIT", "cinta-laundry-frontend.service")
HEALTH_URL = os.environ.get("CINTA_FE_HEALTH_URL", "https://cinta.zuxler.my.id/")
SSH_KEY = Path(os.environ.get("CINTA_FE_SSH_KEY", "~/.ssh/cinta-fe-deploy")).expanduser()

GIT_ENV = {
    **os.environ,
    "GIT_TERMINAL_PROMPT": "0",
    "GIT_SSH_COMMAND": (
        f"ssh -i {SSH_KEY} -o IdentitiesOnly=yes -o BatchMode=yes "
        "-o StrictHostKeyChecking=accept-new -o ConnectTimeout=15"
    ),
}


def log(message):
    print(f"[cinta-autodeploy] {message}", flush=True)


def run(cmd, cwd=None, env=None, timeout=900):
    result = subprocess.run(
        cmd, cwd=cwd, env=env, capture_output=True, text=True, timeout=timeout
    )
    if result.returncode != 0:
        tail = (result.stderr or result.stdout).strip().splitlines()[-5:]
        raise RuntimeError(f"{' '.join(cmd)} gagal: {'; '.join(tail)}")
    return result.stdout.strip()


def git(*args):
    return run(["git", *args], cwd=SOURCE_DIR, env=GIT_ENV, timeout=180)


def read_state(name):
    p = STATE_DIR / name
    return p.read_text().strip() if p.exists() else ""


def write_state():
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    (STATE_DIR / "frontend.sha").write_text(deployed_sha + "\n")
    (STATE_DIR / "frontend.imageid").write_text(deployed_image_id + "\n")


def image_id():
    try:
        return run(["podman", "inspect", "--format", "{{.Id}}", IMAGE_TAG], timeout=60)
    except Exception:
        return ""


def healthy():
    req = urllib.request.Request(HEALTH_URL, headers={"User-Agent": "cinta-autodeploy/1.0"})
    with urllib.request.urlopen(req, timeout=10) as resp:
        headers = {k.lower() for k in resp.headers.keys()}
        return resp.status == 200 and "content-security-policy" in headers


STATE_DIR.mkdir(parents=True, exist_ok=True)
lock = open(STATE_DIR / "frontend.lock", "w")
try:
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
except BlockingIOError:
    log("instance lain sedang berjalan, keluar")
    sys.exit(0)

try:
    if not (SOURCE_DIR / ".git").exists():
        log(f"SOURCE_DIR bukan checkout git: {SOURCE_DIR}")
        sys.exit(1)

    deployed_sha = read_state("frontend.sha")
    git("fetch", "origin", "main")
    remote_sha = git("rev-parse", "origin/main")

    if remote_sha == deployed_sha:
        log(f"main sudah di {remote_sha[:7]}, tidak ada yang perlu dideploy")
        sys.exit(0)

    if git("status", "--porcelain"):
        log("working tree kotor, deploy dibatalkan")
        sys.exit(1)

    prev_image_id = image_id()
    log(f"deploy baru: {deployed_sha[:7] or '<none>'} -> {remote_sha[:7]}")

    git("pull", "--ff-only", "origin", "main")
    if git("rev-parse", "HEAD") != remote_sha:
        raise RuntimeError("HEAD tidak sama dengan origin/main sesudah pull")

    run(
        ["podman", "build", "--format", "docker", "--layers=false",
         "--build-arg", BUILD_ARG, "-t", IMAGE_TAG, "."],
        cwd=SOURCE_DIR, timeout=1200,
    )
    deployed_image_id = image_id()
    if not deployed_image_id or deployed_image_id == prev_image_id:
        raise RuntimeError("image ID hasil build kosong atau tidak berubah")
    log(f"image terbangun, digest lokal (image id): {deployed_image_id[:19]}")

    run(["systemctl", "--user", "restart", UNIT], timeout=120)

    ok = False
    for _ in range(20):
        time.sleep(3)
        try:
            if healthy():
                ok = True
                break
        except Exception:
            pass

    if not ok:
        raise RuntimeError("health check gagal sesudah restart")

    write_state()
    log(f"deploy sukses di {remote_sha[:7]}")
except Exception as error:
    log(f"GAGAL: {error}")
    if "prev_image_id" in dir() and prev_image_id:
        log(f"rollback ke image sebelumnya {prev_image_id[:19]}")
        try:
            run(["podman", "tag", prev_image_id, IMAGE_TAG], timeout=60)
            run(["systemctl", "--user", "restart", UNIT], timeout=120)
        except Exception as rollback_error:
            log(f"rollback juga gagal: {rollback_error}")
    sys.exit(1)
finally:
    lock.close()
