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
Backend saat ini baru memiliki `GET /health`, jadi tetap pakai data tiruan sampai
endpoint pesanan dan chat tersedia.

## Struktur

```
src/pages/        halaman publik dan admin
src/components/   form pesanan, chat, notifikasi
src/api/          mock.js (tiruan), http.js (asli), index.js (pemilih)
src/lib/          aturan pesanan
tests/            tes aturan pesanan
```

## Belum selesai

- Halaman admin belum memakai login.
- Daftar layanan, status awal, dan batas pukul 13.00 masih asumsi.
- Saat deploy, hosting perlu diarahkan agar semua alamat memuat `index.html`
  (supaya `/admin` tidak 404 ketika dimuat ulang).

## Alur kerja Git

Jangan push langsung ke `main`. Buat branch, buka pull request, minta satu orang
meninjau, baru merge.
