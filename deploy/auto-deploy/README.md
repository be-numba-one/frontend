# Auto-deploy frontend di VPS (timer + git + build lokal)

Timer systemd user di VPS memeriksa `main` repo ini tiap 5 menit. Bila SHA berubah,
script menarik perubahan, membangun image frontend, me-restart unitnya, lalu memeriksa
halaman publik. Gagal di tengah jalan mengembalikan image sebelumnya.
Pull GHCR tidak dipakai karena paketnya private dan token pull belum tersedia;
digest yang diverifikasi di sini adalah SHA commit remote dan image ID hasil build lokal.

## Pasang sekali di VPS (user `zuxler`)

1. Buat deploy key read-only, lalu daftarkan public key-nya di
   Settings → Deploy keys repo ini (centang *Allow read-only access*):

   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/cinta-fe-deploy -N '' -C cinta-fe-autodeploy@zuxler-vps
   cat ~/.ssh/cinta-fe-deploy.pub
   ```

2. Jadikan folder sumber sebagai checkout git (cadangkan salinan lama dulu):

   ```bash
   cd ~/Capstone\ Project
   mv frontend frontend.pre-autodeploy
   GIT_SSH_COMMAND='ssh -i ~/.ssh/cinta-fe-deploy -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new' \
     git clone git@github.com:be-numba-one/frontend.git frontend
   ```

3. Pasang script dan unit:

   ```bash
   install -m 0755 frontend/deploy/auto-deploy/pull-deploy.py ~/.local/bin/cinta-pull-deploy.py
   cp frontend/deploy/auto-deploy/cinta-fe-autodeploy.service \
      frontend/deploy/auto-deploy/cinta-fe-autodeploy.timer \
      ~/.config/systemd/user/
   systemctl --user daemon-reload
   systemctl --user enable --now cinta-fe-autodeploy.timer
   ```

4. Uji langsung tanpa menunggu timer:

   ```bash
   systemctl --user start cinta-fe-autodeploy.service
   journalctl --user -u cinta-fe-autodeploy.service -n 30 --no-pager
   ```

Catatan: `VITE_API_URL` yang terbake ditentukan `CINTA_FE_BUILD_ARG` di script
(bawaan: backend VPS). State deploy tersimpan di
`~/.local/state/cinta-autodeploy/frontend.sha` dan `frontend.imageid`.
