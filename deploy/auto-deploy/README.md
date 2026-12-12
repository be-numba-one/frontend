# Auto-deploy frontend di VPS (timer + GHCR digest)

Timer systemd user di VPS memeriksa digest image `ghcr.io/be-numba-one/frontend:latest`
tiap 5 menit. Bila digest berubah, script menarik image persis pada digest itu,
memverifikasi hash manifest, me-restart unit frontend, lalu memeriksa halaman publik.
Gagal di tengah jalan mengembalikan image sebelumnya.

## Pasang sekali di VPS (user `zuxler`)

1. Buat token pull GHCR read-only, lalu simpan di server (jangan lewat chat/repo):

   ```bash
   # Fine-grained PAT: repository frontend, permission Packages read-only,
   # atau classic PAT dengan scope read:packages saja.
   mkdir -p ~/.config/cinta
   printf 'Isi token: '; stty -echo; read TOKEN; stty echo; echo
   printf %s "$TOKEN" > ~/.config/cinta/ghcr-token
   chmod 600 ~/.config/cinta/ghcr-token
   unset TOKEN
   ```

2. Pasang script dan unit:

   ```bash
   install -m 0755 deploy/auto-deploy/pull-deploy.py ~/.local/bin/cinta-pull-deploy.py
   cp deploy/auto-deploy/cinta-fe-autodeploy.service \
      deploy/auto-deploy/cinta-fe-autodeploy.timer \
      ~/.config/systemd/user/
   systemctl --user daemon-reload
   systemctl --user enable --now cinta-fe-autodeploy.timer
   ```

3. Uji langsung tanpa menunggu timer:

   ```bash
   systemctl --user start cinta-fe-autodeploy.service
   journalctl --user -u cinta-fe-autodeploy.service -n 30 --no-pager
   ```

Catatan: user pemilik token dapat diganti lewat `CINTA_GHCR_USER`. State deploy
(digest dan image ID) tersimpan di `~/.local/state/cinta-autodeploy/`.
