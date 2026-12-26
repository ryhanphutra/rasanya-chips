# RasanyaChips — Platform E-Commerce Marketplace

Platform e-commerce modern terinspirasi Shopee untuk toko keripik **RasanyaChips**, dibangun dengan **React 19 + Vite**, **PHP 8 REST API**, dan **MySQL / MariaDB (XAMPP)**.

## Struktur Proyek
- `rasanyachips-app/` — Frontend React + Vite (Marketplace Pembeli + Dashboard Admin)
- `backend-php/` — Backend PHP 8 REST API (PDO prepared statements, session security, CSRF token, upload gambar, transaksi SQL atomik)
- `database/rasanyachips.sql` — Skema relasional MySQL dan seed data awal
- `deploy/xampp.htaccess` & `deploy-xampp.ps1` — Konfigurasi Apache & skrip deploy ke `C:\xampp\htdocs\rasanyachips`
- `docs/sot/` — Dokumen PRD, UI-GUIDELINE, dan IMPLEMENTATION_PLAN

## Cara Menjalankan di XAMPP
1. Jalankan **Apache** dan **MySQL** melalui XAMPP Control Panel.
2. Impor skema database `database/rasanyachips.sql` lewat phpMyAdmin (`http://localhost/phpmyadmin`) atau CLI MySQL:
   ```powershell
   C:\xampp\mysql\bin\mysql.exe -u root < "d:\project s3\RasanyaChips_SOT_Package\database\rasanyachips.sql"
   ```
3. Jalankan skrip deployment untuk membangun frontend dan menyalin aplikasi ke `C:\xampp\htdocs\rasanyachips`:
   ```powershell
   powershell -ExecutionPolicy Bypass -File "d:\project s3\RasanyaChips_SOT_Package\deploy-xampp.ps1"
   ```
4. Buka di browser: `http://localhost/rasanyachips/`

## Akun Demo Awal
- **Admin Utama:** `admin` / `admin@rasanyachips.com` — Password: `admin123` (Portal Admin: `http://localhost/rasanyachips/admin/login`)
- **Kasir/Admin:** `kasir1` / `kasir@rasanyachips.com` — Password: `kasir123`
- **Pembeli (User):** `pembeli@rasanyachips.com` — Password: `user123`
