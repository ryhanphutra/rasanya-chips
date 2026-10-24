# RasanyaChips — Sistem Informasi Administrasi Toko Keripik

Sistem informasi berbasis website untuk administrasi toko keripik menggunakan **React + Vite** dengan pendekatan **Rapid Application Development (RAD)** sesuai kontrak spesifikasi SOT (`PRD.md`, `UI-GUIDELINE.md`, dan `IMPLEMENTATION_PLAN.md`).

---

## 1. Modul yang Telah Diimplementasikan (7 Modul PRD)

1. **Dashboard Admin**
   - Kartu statistik: Total Produk, Kategori Rasa, Stok Menipis (ambang batas default 10 unit), Total Transaksi.
   - Ringkasan total pendapatan terkumpul dan penjualan hari ini.
   - Visualisasi grafik tren omzet harian menggunakan Recharts.
   - Widget peringatan produk yang membutuhkan restock segera.
   - Label status prototipe (*Prototipe RAD — Data Contoh*).

2. **Manajemen Produk**
   - Daftar produk keripik lengkap dengan foto, nama, kategori, harga, stok, dan status ketersediaan.
   - Tambah produk baru dengan validasi harga (BR-01) dan stok awal (BR-02).
   - Edit produk, deskripsi, tautan foto, dan ambang batas stok.
   - Hapus produk dengan konfirmasi serta proteksi arsip (BR-07): jika produk memiliki riwayat transaksi, produk otomatis dinonaktifkan (diarsipkan) agar integritas laporan historis tetap terjaga.
   - Filter berdasarkan kategori, status (Aktif/Nonaktif), dan pencarian nama.

3. **Kategori Produk**
   - Daftar kategori rasa dan jumlah produk yang terhubung.
   - Tambah dan edit nama serta deskripsi kategori rasa.
   - Proteksi relasi SOT: kategori yang masih digunakan oleh produk aktif tidak dapat dihapus sebelum produk dipindahkan.

4. **Manajemen Stok**
   - Tab **Ketersediaan Stok**: status stok aman, menipis (≤ 10), dan habis.
   - Aksi stok masuk (*in*) dan stok keluar/penyesuaian (*out*) dengan validasi jumlah dan alasan wajib.
   - Tab **Riwayat Mutasi Stok (BR-06)**: log audit lengkap mencatat waktu, nama produk, jenis mutasi (stok awal, masuk, keluar, penjualan), jumlah perubahan, stok sebelum/sesudah, alasan, dan operator.
   - Proteksi BR-02: stok tidak dapat dikurangi hingga bernilai negatif.

5. **Transaksi Penjualan (POS / Kasir)**
   - Katalog produk interaktif dengan deteksi ketersediaan stok instan.
   - Pencegahan transaksi jika produk nonaktif atau stok habis (BR-03).
   - Penyesuaian kuantitas item dan kalkulasi total otomatis (BR-08).
   - Pilihan metode pembayaran (Tunai, QRIS, Transfer Bank).
   - Perhitungan uang tunai yang diterima dan kembalian.
   - Pencegahan klik ganda (*double submit prevention*) (BR-05).
   - Pengurangan stok otomatis setelah transaksi berhasil disimpan (BR-04) dan pencatatan otomatis ke log mutasi stok (BR-06).
   - Dialog nota struk / bukti transaksi lengkap dengan opsi cetak.

6. **Laporan Penjualan**
   - Filter periode fleksibel: Hari Ini, 7 Hari Terakhir, 30 Hari Terakhir, Semua Riwayat, dan Kustom Rentang Tanggal.
   - Metrik konsisten (BR-09): total omzet, jumlah transaksi, rata-rata nilai transaksi.
   - Daftar 5 produk terlaris (*Top Selling*) berdasarkan kuantitas terjual.
   - Grafik batang omzet harian.
   - Tabel detail riwayat transaksi.
   - Fitur ekspor laporan ke format file CSV dan cetak laporan.

7. **Login dan Pengguna**
   - Autentikasi sesi admin dan staf kasir.
   - Bantuan tombol cepat login untuk pengujian prototipe (`Raihan Admin` dan `Siti Kasir`).
   - Manajemen akun: daftar pengguna, tambah pengguna baru dengan peran (*Admin*, *Admin Utama*, *Kasir*).
   - Proteksi penghapusan: akun yang sedang aktif digunakan tidak dapat dihapus sendiri.

---

## 2. Cara Menjalankan Proyek Secara Lokal

### Prasyarat
- Node.js versi 18+ atau 20+
- npm versi 9+

### Langkah Instalasi & Menjalankan Dev Server
```bash
# 1. Pindah ke direktori aplikasi
cd rasanyachips-app

# 2. Pasang dependensi
npm install

# 3. Jalankan server pengembangan
npm run dev
```
Akses aplikasi melalui browser di: `http://localhost:5173/`

### Memverifikasi Build Produksi
```bash
npm run build
```

---

## 3. Catatan Arsitektur & Keterbatasan Prototipe

- **Penyimpanan Prototipe:** Menggunakan Local Storage browser dengan pemisahan repositori (`categoryRepository`, `productRepository`, `stockRepository`, `transactionRepository`, `reportRepository`, `authRepository`).
- **Label Data Contoh:** Seluruh data bawaan merupakan data contoh prototipe RAD dan bukan data toko riil.
- **Transisi ke Produksi:** Sesuai kontrak SOT pada `AGENTS.md` dan `PRD.md`, sebelum rilis produksi multi-pengguna, database backend (seperti PostgreSQL / MySQL / Supabase) dan otorisasi sisi server harus diterapkan.
