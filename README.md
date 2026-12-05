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
- Saat deploy, hosting perlu diarahkan agar semua alamat memuat `index.html`
  (supaya `/admin` tidak 404 ketika dimuat ulang).

## Alur kerja Git

Jangan push langsung ke `main`. Buat branch, buka pull request, minta satu orang
meninjau, baru merge.
