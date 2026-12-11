# Frontend Cinta Laundry

Aplikasi web pemesanan laundry untuk UMKM Cinta Laundry (Capstone Asah 2026, tim A26-CS199). React 19, Vite, Tailwind CSS 4.

Fitur utama: form pesanan dengan validasi per kolom dan aturan *same day* otomatis, halaman layanan dan harga, chat tanya jawab, serta login dan dashboard admin untuk melihat, menyaring, dan mengubah status pesanan. Tampilan responsif dan diperiksa di ukuran ponsel. Tanpa backend, aplikasi berjalan dengan data tiruan; dengan backend, lihat bagian "Data tiruan dan backend asli". Model machine learning tidak ada di repo ini.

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

Tabel kasus uji ada di [docs/kasus-uji.md](docs/kasus-uji.md). Uji end-to-end di Chrome (form, database, dashboard, ubah status, chat) ada di folder [`e2e`](e2e/README.md); uji itu membuat pesanan nyata, jadi hanya untuk database uji.

## Data tiruan dan backend asli

Tanpa `VITE_API_URL`, aplikasi memakai data tiruan yang tersimpan di browser.
Mode tiruan menerima username dan password apa saja yang tidak kosong.

Untuk memakai backend asli, isi `VITE_API_URL` di `.env` dengan alamat backend
(lokal: `http://localhost:3000`), lalu buat akun admin lewat petunjuk di README
repo backend. Chat dijawab layanan AI lewat backend, dengan cadangan jawaban tiruan bila layanan AI gagal.

## Struktur

```
src/pages/        halaman pesan, layanan dan harga, login admin, dan admin
src/components/   form pesanan, chat, notifikasi
src/api/          mock.js (tiruan), http.js (asli), index.js (pemilih)
src/lib/          aturan pesanan, daftar layanan (catalog.js), dan sesi login
tests/            tes aturan pesanan, daftar layanan, login, dan filter
e2e/              uji end-to-end di peramban (paket terpisah)
docs/             tabel kasus uji
```

## Belum selesai

- Daftar layanan dan harga disalin manual dari `knowledge_base/kb.json` di repo
  data-science. Jika sumbernya berubah, perbarui `src/lib/catalog.js`.
- Harga cuci lipat dan setrika saja belum dikonfirmasi PIC.
- Nama status pesanan masih asumsi. Same day sudah ditolak pada hari Minggu oleh form
  dan backend, tetapi tanggal merah belum ditangani (menunggu keputusan PIC).

## Deploy (produksi: VPS)

Per 11 Desember 2026 produksi berjalan di VPS tim:

- Frontend: <https://cinta.zuxler.my.id>
- Backend: <https://backend-cinta.zuxler.my.id>. Alamat ini harus menjadi `VITE_API_URL`
  saat *build* (nilainya tertanam di berkas hasil build).

Backend hanya mengizinkan asal yang terdaftar di `FRONTEND_ORIGIN`, jadi alamat frontend
harus sama persis dengan nilai itu (lihat `docs/deploy.md` di repo backend).

Caddy berada di depan frontend dan memasang header keamanan. Nilainya sama dengan
`netlify.toml`, kecuali `connect-src` dipersempit ke alamat backend. Bila web server
diganti, pasang ulang header ini:

```
Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://backend-cinta.zuxler.my.id; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
X-Content-Type-Options nosniff
X-Frame-Options DENY
Referrer-Policy strict-origin-when-cross-origin
Permissions-Policy "camera=(), microphone=(), geolocation=()"
```

Semua rute harus jatuh ke `index.html` (`try_files {path} /index.html`) agar `/admin` tidak
404 saat dimuat ulang. Cara membangun dan menjalankan ada di bagian
[Deploy dengan Docker](#deploy-dengan-docker). Setelah rilis, periksa dari luar:
`curl -I https://cinta.zuxler.my.id/` harus memuat `content-security-policy`, dan buka
langsung `/admin/login` (bukan lewat beranda).

## Alternatif: Deploy ke Netlify (cadangan, tidak dipakai produksi)

Situs cadangan: <https://cinta-laundry.netlify.app>. Tidak lagi dipakai produksi sejak
11 Desember 2026 dan akan dimatikan setelah VPS stabil. Panduan di bawah dipertahankan
bila suatu saat perlu kembali ke Netlify. Backend harus menambahkan alamat Netlify ke
`FRONTEND_ORIGIN` lebih dulu, bila tidak peramban memblokir semua permintaan.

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

## Deploy dengan Docker

`Dockerfile` memakai build multi-stage: Node 22 membangun `dist`, lalu nginx unprivileged menyajikannya di port 8080 dengan SPA fallback (`nginx.conf`). `VITE_API_URL` diteruskan saat build:

```bash
docker build --build-arg VITE_API_URL=https://backend-cinta.zuxler.my.id -t cinta-laundry-frontend .
docker run -d --name cinta-laundry-frontend -p 127.0.0.1:3124:8080 cinta-laundry-frontend
```

`deploy/cinta-laundry-frontend.container` adalah unit Quadlet rootless (Podman) contoh dari server lama; `PublishPort` di dalamnya, termasuk alamat Tailscale, milik server itu dan perlu disesuaikan sebelum dipakai di server lain. GitHub Actions (`.github/workflows/ci.yml`) menjalankan tes, build, dan build image pada setiap push/PR, serta menerbitkan image ke GHCR saat `main` diperbarui.

## Penggunaan AI

Sesuai Aturan Penggunaan AI Asah, bagian yang dikerjakan dengan bantuan AI dijelaskan di sini.

- **Alat:** Claude (Anthropic) lewat Claude Code, dipakai oleh Daffa (Full-Stack).
- **Cakupan:** kerangka React; halaman layanan dan harga; form pesanan (*same day* otomatis, error per kolom, kolom catatan); filter status dashboard; konfigurasi deploy Netlify dan pemanasan server; header keamanan dan CSP; tes otomatis dan uji end-to-end; dokumentasi.
- **Cara kerja:** AI menyusun kode, tes, dan dokumentasi dari arahan anggota tim. Hasilnya dijalankan (tes otomatis dan uji di peramban), lalu di-merge hanya setelah disetujui anggota tim. Commit yang dibantu ditandai penulis "Claude" dan/atau trailer `Co-Authored-By: Claude` (11 dari 16 commit non-merge per 7 Desember 2026).
- **Bukan dari sesi Claude Code ini:** commit penulis lain di riwayat Git, yaitu `farenarchitect` (halaman login admin, integrasi manajemen pesanan, dan perapian tampilan ponsel) dan `ftdaily` (image Docker, CI/CD, dan panduan deploy). Penggunaan AI pada commit tersebut dijelaskan oleh penulisnya masing-masing.

## Alur kerja Git

Jangan push langsung ke `main`. Buat branch, buka pull request, minta satu orang
meninjau, baru merge.
