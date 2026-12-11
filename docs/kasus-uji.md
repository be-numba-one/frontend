# Tabel kasus uji: frontend Cinta Laundry

Dibuat dari judul tes otomatis per 7 Desember 2026 (39 kasus). Judul tes menyatakan perilaku yang diharapkan. Kolom hasil diambil saat tabel dibuat; status terbaru: jalankan `npm test`. Dokumen ini disalin ke Project Brief bila perlu.

| No | Area | Kasus uji (perilaku yang diharapkan) | Berkas | Hasil 7 Des |
| --- | --- | --- | --- | --- |
| 1 | Sesi admin dan API | manajemen token menyimpan, membaca, mengecek login, dan menghapus JWT di localStorage | `tests/adminAuthAndApi.test.js` | Lulus |
| 2 | Sesi admin dan API | validateLoginInput menolak input kosong dan formatOrderTime memformat ke WIB | `tests/adminAuthAndApi.test.js` | Lulus |
| 3 | Sesi admin dan API | submitAdminLogin menyimpan token dan mengarahkan ke /admin saat berhasil | `tests/adminAuthAndApi.test.js` | Lulus |
| 4 | Sesi admin dan API | submitAdminLogin mengembalikan pesan error ramah saat gagal dan logoutAdmin menghapus sesi | `tests/adminAuthAndApi.test.js` | Lulus |
| 5 | Sesi admin dan API | applyOrderStatusUpdate memperbarui status satu pesanan secara real-time | `tests/adminAuthAndApi.test.js` | Lulus |
| 6 | Sesi admin dan API | createHttpApi mengirim kredensial login, header Bearer, dan menangani respons 401 otomatis | `tests/adminAuthAndApi.test.js` | Lulus |
| 7 | Sesi admin dan API | warmUp memanggil /health tanpa melempar galat, bahkan saat server tidak terjangkau | `tests/adminAuthAndApi.test.js` | Lulus |
| 8 | Sesi admin dan API | batas waktu permintaan cukup panjang untuk server gratis yang baru bangun | `tests/adminAuthAndApi.test.js` | Lulus |
| 9 | Halaman admin dan publik | halaman publik tetap utuh dan tidak terganggu oleh rute admin | `tests/adminPages.test.js` | Lulus |
| 10 | Halaman admin dan publik | form pesanan menyediakan kolom catatan opsional | `tests/adminPages.test.js` | Lulus |
| 11 | Halaman admin dan publik | rute /layanan menampilkan harga, dan form memuat semua layanan | `tests/adminPages.test.js` | Lulus |
| 12 | Halaman admin dan publik | rute /admin/login menampilkan form login admin lengkap beserta state loading dan error | `tests/adminPages.test.js` | Lulus |
| 13 | Halaman admin dan publik | tombol Show/Hide Password mengubah tipe input antara password dan text tanpa men-submit form | `tests/adminPages.test.js` | Lulus |
| 14 | Halaman admin dan publik | rute /admin melindungi dashboard jika belum login dan menampilkannya setelah ada token | `tests/adminPages.test.js` | Lulus |
| 15 | Halaman admin dan publik | AdminDashboardView menampilkan state kosong, detail pesanan lengkap, penanda Same Day, dan kontrol status | `tests/adminPages.test.js` | Lulus |
| 16 | Halaman admin dan publik | dashboard: filter status menyaring daftar dan menampilkan jumlah per status | `tests/adminPages.test.js` | Lulus |
| 17 | Katalog layanan | nama layanan unik dan muat di backend (maksimal 100 karakter) | `tests/catalog.test.js` | Lulus |
| 18 | Katalog layanan | penanda same day di katalog cocok dengan aturan nama | `tests/catalog.test.js` | Lulus |
| 19 | Katalog layanan | harga yang belum dikonfirmasi tidak ditampilkan sebagai angka | `tests/catalog.test.js` | Lulus |
| 20 | Katalog layanan | daftar layanan sama dengan backend | `tests/catalog.test.js` | Lulus |
| 21 | Filter status dashboard | filterOrders: semua mengembalikan semuanya, status memilih yang cocok | `tests/orderFilter.test.js` | Lulus |
| 22 | Filter status dashboard | filterOrders: nilai asing tidak menyembunyikan pesanan | `tests/orderFilter.test.js` | Lulus |
| 23 | Filter status dashboard | countByStatus: jumlah per status dan total, status tak dikenal hanya masuk total | `tests/orderFilter.test.js` | Lulus |
| 24 | Aturan pesanan (form) | same day mengikuti jam WIB | `tests/orderRules.test.js` | Lulus |
| 25 | Aturan pesanan (form) | hari Minggu same day selalu tutup, hari lain mengikuti jam | `tests/orderRules.test.js` | Lulus |
| 26 | Aturan pesanan (form) | catatan dirapikan sebelum dikirim | `tests/orderRules.test.js` | Lulus |
| 27 | Aturan pesanan (form) | form kosong menghasilkan empat error | `tests/orderRules.test.js` | Lulus |
| 28 | Aturan pesanan (form) | pesanan lengkap lolos validasi | `tests/orderRules.test.js` | Lulus |
| 29 | Aturan pesanan (form) | layanan same day otomatis menandai pesanan sebagai same day | `tests/orderRules.test.js` | Lulus |
| 30 | Aturan pesanan (form) | di luar jam, error menempel pada kolom penyebabnya | `tests/orderRules.test.js` | Lulus |
| 31 | Aturan pesanan (form) | error dari server dipetakan ke kolom | `tests/orderRules.test.js` | Lulus |
| 32 | Chat tiruan | chat tiruan: "halo kak" menghasilkan sapaan_umum / answer | `tests/mockChat.test.js` | Lulus |
| 33 | Chat tiruan | chat tiruan: "mau pesan jemput cucian" menghasilkan pemesanan / open_order_form | `tests/mockChat.test.js` | Lulus |
| 34 | Chat tiruan | chat tiruan: "harga cuci kiloan berapa?" menghasilkan harga / escalate_admin | `tests/mockChat.test.js` | Lulus |
| 35 | Chat tiruan | chat tiruan: "jam buka kapan?" menghasilkan jam_operasional / escalate_admin | `tests/mockChat.test.js` | Lulus |
| 36 | Chat tiruan | chat tiruan: "alamat laundry di mana" menghasilkan lokasi / escalate_admin | `tests/mockChat.test.js` | Lulus |
| 37 | Chat tiruan | chat tiruan: "baju saya luntur" menghasilkan komplain / escalate_admin | `tests/mockChat.test.js` | Lulus |
| 38 | Chat tiruan | chat tiruan: "apa kabar cuaca hari ini" menghasilkan layanan / escalate_admin | `tests/mockChat.test.js` | Lulus |
| 39 | Chat tiruan | chat tiruan tidak menampilkan teks dummy kepada pengunjung | `tests/mockChat.test.js` | Lulus |

## Uji end-to-end di peramban (`e2e/`)

10 langkah di Chrome terhadap PostgreSQL, backend, dan frontend asli (7 Des 2026, 10/10 lulus). Screenshot tiap tahap disimpan di `e2e/output/` saat dijalankan. Lihat `e2e/README.md`.

| No | Langkah | Hasil yang diharapkan |
| --- | --- | --- |
| E1 | Halaman pesan dibuka | Form pesanan tampil |
| E2 | Kirim form kosong | Kolom wajib ditandai, tidak ada pesanan terkirim |
| E3 | Kirim pesanan valid | Tanda berhasil "Pesanan diterima" |
| E4 | Login admin dengan sandi salah | Ditolak, tetap di halaman login |
| E5 | Login admin benar | Pesanan uji muncul dengan status dijemput |
| E6 | Ubah status ke diproses lalu muat ulang halaman | Status tersimpan di database |
| E7 | Saring status diproses dan dijemput | Pesanan uji hanya ada di saringan diproses |
| E8 | Logout lalu buka /admin | Kembali ke halaman login |
| E9 | Kirim pesan pemesanan ke chat | Dijawab dan menawarkan tautan form pesanan |
| E10 | Seluruh sesi | Tidak ada error JavaScript |

