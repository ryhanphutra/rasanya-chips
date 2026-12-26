# UI-GUIDELINE — RasanyaChips Marketplace
**Versi:** 2.0  
**Status:** Disetujui  
**Arah visual:** Modern E-Commerce Marketplace (terinspirasi Shopee) — Orange & Putih bersih dengan aksen kuning hangat

## 1. Prinsip Desain
- **Identitas Brand RasanyaChips:** Warna utama orange (`#EE4D2D` / `#F97316`) dan permukaan putih bersih (`#FFFFFF`), latar lembut (`#F5F5F5` / `#FFF7ED`).
- **Bersih & Profesional:** Tata letak terstruktur, rapi, tidak berlebihan, mudah dipindai pembeli maupun admin.
- **Responsif:** Nyaman digunakan di desktop, tablet, dan mobile (navbar adaptif, grid product card responsif, tabel admin dapat di-scroll horizontal).

## 2. Navigasi
- **USER Marketplace:**
  - Top bar / Navbar orange-putih: Logo RasanyaChips, Search bar produk, Ikon Keranjang dengan badge jumlah, Navigasi cepat (`Beranda`, `Produk`, `Kategori`, `Pesanan Saya`, `Profil`, `Login / Register` atau menu akun).
- **ADMIN Dashboard (Terpisah di `/admin/*`):**
  - Sidebar navigasi terstruktur: `Dashboard`, `Data Produk`, `Tambah Produk`, `Kategori Produk`, `Manajemen Stok`, `Transaksi POS`, `Data Pesanan`, `Data Pengguna`, `Laporan Penjualan`, `Lihat Toko`, dan `Logout`.

## 3. Komponen Utama Marketplace
- **Banner Promosi:** Carousel/hero banner orange modern dengan CTA langsung ke katalog promo/unggulan.
- **Kategori Strip:** Kartu/ikon kategori keripik yang dapat diklik untuk filter produk.
- **Product Card:** Rasio gambar rapi, nama produk (2 baris max), harga orange menonjol, badge stok/terjual, dan tombol cepat `+ Keranjang` atau klik ke Detail Produk.
- **Status Pesanan Badge:** Warna & ikon jelas untuk `Menunggu Pembayaran`, `Diproses`, `Dikirim`, `Selesai`, dan `Dibatalkan`.
