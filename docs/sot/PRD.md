# PRD — RasanyaChips E-Commerce Marketplace
**Versi:** 2.0  
**Status:** Disetujui  
**Produk:** Platform E-Commerce Marketplace & Sistem Administrasi Toko Keripik **RasanyaChips** (React Vite + PHP 8 + MySQL/MariaDB XAMPP)

## 1. Ringkasan
RasanyaChips adalah platform e-commerce modern terinspirasi Shopee untuk toko keripik **RasanyaChips** yang menghubungkan pembeli (USER) dan pengelola toko (ADMIN) dalam satu ekosistem terintegrasi dengan database MySQL.

## 2. Pengguna dan Peran
- **USER (`role = 'user'`):** Pembeli yang dapat mendaftar, login, menjelajahi produk, mengelola keranjang, checkout, mengelola profil/alamat pengiriman, dan memantau riwayat serta status pesanan.
- **ADMIN (`role = 'admin'` / `'superadmin'`):** Pengelola toko yang mengakses dashboard admin terpisah untuk mengelola produk, kategori, stok, transaksi POS, pesanan marketplace, pengguna, dan laporan penjualan.

## 3. Ruang Lingkup Fungsional
### A. Marketplace & Sistem Pembeli (USER)
1. **Beranda & Eksplorasi Produk:** Navbar berlogo RasanyaChips, search bar, menu kategori, banner promosi, grid product card responsif, halaman seluruh produk, filter kategori/urutan harga, dan halaman detail produk.
2. **Autentikasi & Akun:** Registrasi (nama, email, nomor HP, password), login/logout berbasis session PHP + hash password, validasi email & password.
3. **Dashboard / Profil User:** Edit profil akun, kelola alamat pengiriman (`alamat`), lihat ringkasan transaksi & status pesanan.
4. **Keranjang Belanja (`cart`, `cart_items`):** Tambah produk, ubah kuantitas, hapus item, hitung subtotal/total otomatis, validasi stok tersedia dari database.
5. **Checkout (`orders`, `order_items`, `pembayaran`):** Isi nama penerima, nomor HP, alamat lengkap (atau pilih dari alamat tersimpan), pilih item yang dibeli, rincian pembayaran, konfirmasi pesanan dengan transaksi database atomik (`FOR UPDATE`), pengurangan stok & pencatatan `stock_logs`.
6. **Pesanan Saya:** Daftar pesanan user, nomor pesanan unik, detail item & pembayaran, status pesanan (`Menunggu Pembayaran`, `Diproses`, `Dikirim`, `Selesai`, `Dibatalkan`).

### B. Sistem Administrasi Toko (ADMIN — Terpisah & Terproteksi)
1. **Dashboard Admin:** Total produk, total pesanan, total pengguna, total pendapatan (tidak termasuk pesanan dibatalkan), pesanan terbaru, stok menipis, dan grafik tren penjualan.
2. **Manajemen Produk & Kategori:** Tambah, edit, hapus/arsip produk, upload gambar produk tervalidasi, atur harga, stok, deskripsi, kategori, dan status aktif.
3. **Manajemen Stok & Transaksi POS:** Penyesuaian stok masuk/keluar, riwayat `stock_logs`, serta kasir POS toko yang tetap berjalan dan tercatat ke `orders` + `pembayaran`.
4. **Manajemen Pesanan:** Daftar semua pesanan pelanggan, detail pesanan, identitas pembeli, alamat pengiriman, ubah status pesanan (`Menunggu Pembayaran`, `Diproses`, `Dikirim`, `Selesai`, `Dibatalkan`), perbarui kurir/resi pengiriman, dan pemulihan stok otomatis saat pesanan dibatalkan.
5. **Manajemen User:** Daftar pengguna, detail akun pengguna, riwayat transaksi per pengguna, dan pengelolaan status/peran akun.
6. **Laporan Penjualan:** Total transaksi, total pendapatan, produk paling banyak terjual, riwayat penjualan, filter periode tanggal, ekspor CSV, dan cetak laporan.

## 4. Aturan Bisnis & Keamanan
- **BR-01 s/d BR-10:** Seluruh aturan inti pada versi 1.0 tetap berlaku (harga/stok non-negatif, validasi stok & harga dari database, transaksi atomik checkout, histori stok, pengarsipan produk bertransaksi, konsistensi metrik laporan, otorisasi backend admin).
- Keamanan: `password_hash`, PDO prepared statements, proteksi CSRF (`X-CSRF-Token`), proteksi XSS, validasi upload gambar (`finfo` MIME + batas ukuran), HTTP-only session cookie, dan larangan keras akses user biasa ke rute/API admin.
