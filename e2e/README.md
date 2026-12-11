# Uji end-to-end (peramban)

Menjalankan alur utama di Chrome sungguhan: form pesanan, database, login admin, ubah status
(dicek tersimpan setelah muat ulang), saringan status, logout, dan chat. Menyimpan screenshot
tiap tahap di `e2e/output/` sebagai bukti untuk Project Brief.

**Peringatan:** uji ini membuat satu pesanan nyata bernama "E2E Uji ..." di database yang
disambungkan ke backend. Jalankan hanya terhadap database uji (mis. branch Neon `dev`), bukan
`production`, dan bersihkan pesanan uji sebelum uji PIC dan demo.

## Cara menjalankan

1. Backend berjalan dengan database uji dan akun admin (`npm run db:seed-admin`). `FRONTEND_ORIGIN`
   backend harus memuat alamat frontend yang diuji.
2. Frontend dibangun dengan `VITE_API_URL=<alamat backend>` lalu disajikan (`npm run build`,
   `npx vite preview`), atau pakai alamat deploy yang sudah tersambung ke backend uji.
3. Dari folder `e2e`:

```
npm install
E2E_FRONT_URL=http://127.0.0.1:4173 E2E_ADMIN_USER=admin E2E_ADMIN_PASSWORD=... E2E_CONFIRM_TEST_DB=yes npm test
```

Di Windows (cmd) gunakan `set NAMA=nilai` per baris sebelum `npm test`. Chrome harus terpasang;
jika letaknya tidak standar, isi `E2E_CHROME_PATH`.
Kode keluar 0 bila semua langkah lulus.
