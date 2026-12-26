# IMPLEMENTATION_PLAN — RasanyaChips E-Commerce Marketplace
**Versi:** 2.0  
**Status:** Disetujui  
**Stack:** React 19 + Vite 8 (Frontend) + PHP 8 REST API (Backend) + MySQL/MariaDB (XAMPP)

## 1. Struktur Folder Proyek
```text
RasanyaChips_SOT_Package/
├── backend-php/
│   ├── api/
│   │   ├── index.php          # Router REST API & middleware auth/CSRF
│   │   ├── auth.php           # Register, login, logout, profile, addresses, CSRF
│   │   ├── catalog.php        # Public/Admin produk, kategori, upload gambar
│   │   ├── cart.php           # Keranjang belanja database (cart, cart_items)
│   │   ├── orders.php         # Checkout atomik, riwayat pesanan user, update status admin
│   │   ├── admin.php          # Dashboard, stock logs, manajemen user, laporan penjualan, POS
│   ├── config/
│   │   ├── database.php       # Koneksi PDO MySQL/MariaDB + auto-init helper
│   └── helpers/
│       ├── response.php       # JSON response, sanitasi, validasi
│       └── security.php       # Session security, CSRF, auth guards, upload validator
├── database/
│   └── rasanyachips.sql       # Skema lengkap + seed data awal
├── docs/sot/                  # PRD, UI-GUIDELINE, IMPLEMENTATION_PLAN
├── rasanyachips-app/          # Frontend React + Vite
├── deploy-xampp.ps1           # Script sinkronisasi build + backend PHP ke C:\xampp\htdocs\rasanyachips
└── AGENTS.md
```

## 2. Tahapan Pengerjaan
1. **Tahap 1:** Audit source code existing (`rasanyachips-app`) dan environment XAMPP (PHP 8.0.30, MariaDB 10.4.32, Apache `mod_rewrite`).
2. **Tahap 2:** Desain skema database relasional MySQL (`database/rasanyachips.sql`) dan sistem autentikasi berbasis session + password hashing + CSRF.
3. **Tahap 3:** Implementasi backend PHP (`backend-php/`) untuk seluruh endpoint User & Admin beserta lapisan keamanan.
4. **Tahap 4:** Implementasi halaman User Marketplace di React (`Beranda`, `Produk`, `Detail Produk`, `Kategori`, `Keranjang`, `Checkout`, `Pesanan Saya`, `Profil`, `Login/Register`).
5. **Tahap 5:** Pembaruan & penambahan halaman Admin di React (`/admin/*`: Dashboard, Data Produk + Upload Gambar, Tambah Produk, Kategori, Stok, POS, Data Pesanan, Data Pengguna, Laporan Penjualan).
6. **Tahap 6:** Penyempurnaan UI/UX bergaya Shopee (orange & putih), responsivitas mobile/desktop, dan deployment ke `C:\xampp\htdocs\rasanyachips`.
7. **Tahap 7:** Pengujian komprehensif (syntax PHP `php -l`, import & query MySQL, API integration test, lint & production build React).
