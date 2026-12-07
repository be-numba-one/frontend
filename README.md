# Frontend Cinta Laundry

Aplikasi pemesanan laundry (React, Vite, Tailwind CSS).

## Kebutuhan

- Node.js 22.12 atau lebih baru

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`.

## Tes dan build

```bash
npm test
npm run build
```

## Data tiruan dan backend asli

Tanpa `VITE_API_URL`, aplikasi memakai data tiruan yang tersimpan di browser.
Mode tiruan menerima username dan password apa saja yang tidak kosong.

Untuk memakai backend asli, isi `VITE_API_URL` di `.env` dengan alamat backend
(lokal: `http://localhost:3000`), lalu buat akun admin lewat petunjuk di README
repo backend. Endpoint chat di backend saat ini masih tiruan.

## Struktur

```
src/pages/        halaman pesan, layanan dan harga, login admin, dan admin
src/components/   form pesanan, chat, notifikasi
src/api/          mock.js (tiruan), http.js (asli), index.js (pemilih)
src/lib/          aturan pesanan, daftar layanan (catalog.js), dan sesi login
tests/            tes aturan pesanan, daftar layanan, dan login
```

## Belum selesai

- Daftar layanan dan harga disalin manual dari `knowledge_base/kb.json` di repo
  data-science. Jika sumbernya berubah, perbarui `src/lib/catalog.js`.
- Harga cuci lipat dan setrika saja belum dikonfirmasi PIC.
- Nama status pesanan masih asumsi. Hari Minggu dan tanggal merah belum ditolak
  oleh form maupun backend.

## Deploy ke Netlify

Konfigurasi ada di `netlify.toml` (perintah build, folder hasil, dan pengalihan semua
alamat ke `index.html` agar `/admin` tidak 404 saat dimuat ulang). Backend harus sudah
punya alamat lebih dulu; urutan lengkapnya ada di `docs/deploy.md` repo backend.

1. Di Netlify: **Add new project**, **Import an existing project**, pilih GitHub, lalu repo
   `be-numba-one/frontend`. Perintah build dan folder sudah terbaca dari `netlify.toml`.
2. Sebelum deploy pertama, buka **Project configuration**, **Environment variables**, tambah
   `VITE_API_URL` berisi alamat backend, misalnya `https://cinta-laundry-backend.onrender.com`
   (tanpa garis miring di akhir). Variabel ini dibaca saat build, jadi mengubahnya
   memerlukan deploy ulang. Isinya terlihat di browser, jangan taruh rahasia di sini.
3. Setelah situs punya alamat, pasang alamat itu sebagai `FRONTEND_ORIGIN` di Render
   (kalau tidak sama persis, browser memblokir semua permintaan ke backend).
4. Paket gratis Netlify memakai kredit bulanan dan setiap deploy produksi memakai
   sebagian. Deploy secukupnya, misalnya hanya dari `main` setelah PR di-merge.

Server backend gratis tidur saat sepi. Aplikasi memanggil `/health` begitu dibuka,
jadi server biasanya sudah bangun saat pelanggan selesai mengisi form. Permintaan
pertama setelah lama sepi tetap bisa memakan waktu sampai satu menit.

## Deploy dengan Docker

`Dockerfile` memakai build multi-stage: Node 22 membangun `dist`, lalu nginx unprivileged menyajikannya di port 8080 dengan SPA fallback (`nginx.conf`). `VITE_API_URL` diteruskan saat build:

```bash
docker build --build-arg VITE_API_URL=https://backend-cinta.labpsiug.my.id -t cinta-laundry-frontend .
docker run -d --name cinta-laundry-frontend -p 127.0.0.1:3124:8080 cinta-laundry-frontend
```

Di server-337 deploy dijalankan rootless lewat Podman + Quadlet (`deploy/cinta-laundry-frontend.container`, publish `127.0.0.1:3124` dan IP Tailscale) di belakang Caddy dan Cloudflare Tunnel dengan hostname `cinta.labpsiug.my.id`. GitHub Actions (`.github/workflows/ci.yml`) menjalankan tes, build, dan build image pada setiap push/PR, serta menerbitkan image ke GHCR saat `main` diperbarui.

## Alur kerja Git

Jangan push langsung ke `main`. Buat branch, buka pull request, minta satu orang
meninjau, baru merge.
