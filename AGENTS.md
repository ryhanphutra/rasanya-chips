# AGENTS.md — Kontrak Proyek RasanyaChips

## 1. Sumber kebenaran
Dokumen berikut adalah acuan utama proyek:
1. `docs/sot/PRD.md`
2. `docs/sot/UI-GUIDELINE.md`
3. `docs/sot/IMPLEMENTATION_PLAN.md`

Baca ketiganya sebelum mengubah kode.

## 2. Ruang lingkup platform
RasanyaChips adalah platform e-commerce marketplace modern (terinspirasi Shopee) dengan dua peran akses utama:
1. **USER / Pembeli:**
   - Beranda marketplace, banner promosi, pencarian & filter kategori produk
   - Halaman produk & detail produk (foto, nama, harga, deskripsi, stok)
   - Registrasi, login, logout, manajemen profil & alamat pengiriman
   - Keranjang belanja terhubung database (validasi stok & subtotal otomatis)
   - Checkout dengan transaksi database atomik & rincian pembayaran
   - Riwayat pesanan & detail status (`Menunggu Pembayaran`, `Diproses`, `Dikirim`, `Selesai`, `Dibatalkan`)
2. **ADMIN / Pengelola Toko:**
   - Seluruh modul operasional toko yang sudah berjalan: Dashboard Admin, Manajemen Produk (termasuk upload gambar), Kategori Produk, Manajemen Stok & Riwayat Stok, Transaksi Penjualan POS, Laporan Penjualan, dan Pengguna & Akun
   - Manajemen Pesanan Pelanggan (detail, identitas pembeli, alamat, ubah status pesanan, status pengiriman/resi, pembatalan & pemulihan stok)
   - Manajemen User (daftar, detail akun, riwayat transaksi per pengguna, kelola status/peran)

## 3. Kontrak teknologi
- **Front-end:** React + Vite (`rasanyachips-app/`), React Router, Lucide React, Recharts, CSS modular + design tokens.
- **Back-end:** PHP 8+ REST API (`backend-php/`) dengan PDO prepared statements, session security, dan CSRF protection.
- **Database:** MySQL / MariaDB (XAMPP) dengan skema relasional (`database/rasanyachips.sql`).
- **Local Deployment:** Dapat dijalankan melalui XAMPP (`C:\xampp\htdocs\rasanyachips`) maupun Vite dev server.

## 4. Kontrak UI/UX
- Pertahankan identitas brand **RasanyaChips** dengan warna utama orange (`#EE4D2D` / `#F97316`) dan putih (`#FFFFFF`) serta aksen kuning lembut.
- Tampilan marketplace bersih, modern, responsif desktop dan mobile, tanpa dekorasi berlebihan.
- Status transaksi/pesanan/stok disampaikan dengan label dan ikon yang jelas.
- Sertakan loading, empty, error, dan success state yang relevan.

## 5. Kontrak arsitektur & keamanan
- Pisahkan presentasi React, repository/API client, dan backend PHP + PDO.
- Semua password wajib di-hash (`password_hash` / `password_verify`).
- Semua query SQL wajib menggunakan PDO prepared statements.
- Validasi harga, subtotal, total, dan ketersediaan stok pada checkout/POS wajib dilakukan di backend dari database.
- Checkout dan pembatalan pesanan wajib menggunakan transaksi database (`beginTransaction`, `commit`, `rollBack`) dengan `SELECT ... FOR UPDATE`.
- Terapkan proteksi CSRF (`X-CSRF-Token`), XSS mitigation, upload gambar tervalidasi (`finfo` MIME + ukuran), dan pembatasan akses halaman/API admin (`role IN ('admin','superadmin')`).

## 6. Aturan bisnis yang tidak boleh dilanggar
- Harga dan jumlah stok tidak boleh negatif (`BR-01`, `BR-02`).
- Produk nonaktif, diarsipkan, atau stok tidak mencukupi tidak dapat dibeli (`BR-03`).
- Stok dikurangi di dalam transaksi database setelah order/transaksi berhasil disimpan (`BR-04`, `BR-05`).
- Perubahan stok dicatat pada `stock_logs` (`BR-06`), termasuk pemulihan stok jika pesanan dibatalkan.
- Produk yang sudah memiliki riwayat transaksi diarsipkan (`is_archived = 1`, `status = 'inactive'`) alih-alih dihapus permanen agar histori pesanan tetap utuh (`BR-07`).
- Total transaksi/order dihitung dari harga produk database × kuantitas (+ ongkos kirim bila ada) (`BR-08`).
- Dashboard dan Laporan Penjualan mengecualikan pesanan `Dibatalkan` dari total pendapatan (`BR-09`).
- Akses halaman/API admin wajib terautentikasi dan terotorisasi di backend (`BR-10`).

## 7. Pemeriksaan dan pelaporan
- Jalankan pemeriksaan yang tersedia: `php -l` pada seluruh file PHP, verifikasi koneksi & skema MySQL, `npm run lint`, dan `npm run build`.
- Uji alur utama (registrasi/login user & admin, otorisasi admin, CRUD produk, keranjang, checkout transaksional, update status pesanan, laporan).
