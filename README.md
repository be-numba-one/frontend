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
- Nama status pesanan masih asumsi. Same day sudah ditolak pada hari Minggu oleh form
  dan backend, tetapi tanggal merah belum ditangani (menunggu keputusan PIC).

## Deploy ke Netlify

Situs: <https://cinta-laundry.netlify.app>

Repo ini *private* dan milik organisasi, dan paket gratis Netlify menolak mem-*build*
repo seperti itu langsung dari GitHub (galat "Organization-owned private repository
detected"). Karena itu *deploy* dilakukan **manual lewat Netlify CLI dari laptop**, dan
tautan repo di Netlify sengaja diputus. Bila repo kelak dibuat publik, tautan bisa
disambungkan lagi (Project configuration, Build & deploy, Repository) dan *deploy*
menjadi otomatis tiap *push* ke `main`.

`netlify.toml` memuat perintah build, folder hasil, dan pengalihan semua alamat ke
`index.html` agar `/admin` tidak 404 saat dimuat ulang.

### Sekali per laptop

```
npx netlify login
npx netlify link --name cinta-laundry
```

### Setiap rilis

1. `git checkout main` lalu `git pull`.
2. Siapkan `.env.production` di akar folder (berkas ini tidak masuk Git):
   - `VITE_API_URL=` (kosong) memakai data tiruan.
   - `VITE_API_URL=https://alamat-backend` memakai backend asli, tanpa garis miring di
     akhir.

   Saat `npm run build`, isi `.env.production` **mengalahkan** `.env`. Dengan begitu
   `VITE_API_URL=http://localhost:3000` di `.env` untuk pengembangan lokal tidak ikut
   tertanam di situs publik. Nilai dibaca saat *build*, jadi mengubahnya berarti
   *build* dan *deploy* ulang. Nilainya terlihat di browser, jangan taruh rahasia.
3. `npm run build`
4. Pastikan tidak ada alamat lokal di hasil build. Perintah ini harus tidak mencetak apa
   pun:
   - cmd: `findstr /s /m "localhost:3000" dist\*`
   - bash: `grep -rl "localhost:3000" dist`
5. `npx netlify deploy --prod --dir=dist`
6. Uji dari ponsel: beranda, form pesanan, dan buka langsung `/admin/login` (bukan lewat
   beranda) untuk memastikan pengalihan SPA bekerja.

### Terkait backend

- Backend wajib beralamat **HTTPS**. Halaman HTTPS yang memanggil API `http://` diblokir
  browser (*mixed content*).
- Alamat frontend di atas dipasang persis sebagai `FRONTEND_ORIGIN` di backend (tanpa
  garis miring di akhir). Jika tidak sama persis, browser memblokir semua permintaan.
- Paket gratis Netlify memakai kredit bulanan dan setiap *deploy* produksi memakai
  sebagian. *Deploy* secukupnya, misalnya hanya dari `main` setelah PR di-*merge*.
- Bila backend berada di layanan gratis yang tidur saat sepi, aplikasi memanggil
  `/health` begitu dibuka, jadi server biasanya sudah bangun saat pelanggan selesai
  mengisi form. Permintaan pertama setelah lama sepi tetap bisa memakan waktu sampai satu
  menit.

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
