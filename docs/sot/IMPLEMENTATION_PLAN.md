# IMPLEMENTATION_PLAN — RasanyaChips
**Versi:** 1.0  
**Status:** Disetujui sebagai rencana  
**Teknologi front-end:** React + Vite  
**Metode:** Rapid Application Development (RAD)

## 1. Sasaran
Menerjemahkan PRD dan UI-GUIDELINE menjadi rencana implementasi bertahap yang dapat diuji. Dokumen ini bukan kode aplikasi dan tidak mengunci backend/database sebelum keputusan dibuat.

## 2. Stack yang direncanakan
| Area | Pilihan awal | Catatan |
|---|---|---|
| UI | React + Vite | Disepakati |
| Bahasa | JavaScript + JSX | Pilihan awal sederhana; dapat dikonfirmasi sebelum coding |
| Routing | React Router | Untuk navigasi antarmodul |
| Styling | CSS modular + design tokens | Mengikuti UI-GUIDELINE |
| Ikon | Lucide React | Ikon konsisten |
| Grafik | Recharts | Untuk laporan/dashboard jika diperlukan |
| State | React hooks; Context bila sesuai | Hindari kompleksitas sebelum dibutuhkan |
| Pengujian | Vitest + React Testing Library | Pengujian unit dan komponen |
| Backend/database | Belum diputuskan | Harus ditinjau sebelum produksi |
| Data prototipe | Mock data melalui repository | Bukan penyimpanan produksi |

Dependensi akhir harus diperiksa kompatibilitas dan dipasang pada saat implementasi. Jangan mengklaim paket telah dipasang sebelum perintah benar-benar dijalankan.

## 3. Arsitektur
### Presentation layer
Halaman, layout, komponen UI, tabel, form, modal, grafik, status, dan navigasi.

### Application layer
Hooks, validasi, aturan bisnis, dan alur antarfitur.

### Data access layer
Repository/service untuk produk, kategori, stok, transaksi, laporan, dan pengguna.

### Data provider
Awalnya dapat berupa mock provider untuk membangun dan menguji UI. Sebelum penggunaan nyata, tentukan backend/database dan autentikasi. Local storage hanya untuk prototipe lokal bila disetujui; jangan menganggapnya aman atau memadai untuk multi-pengguna produksi.

## 4. Struktur folder usulan
```text
rasanyachips/
├── docs/
│   └── sot/
│       ├── PRD.md
│       ├── UI-GUIDELINE.md
│       └── IMPLEMENTATION_PLAN.md
├── public/
├── src/
│   ├── app/
│   ├── components/
│   ├── layouts/
│   ├── pages/
│   ├── hooks/
│   ├── services/
│   ├── repositories/
│   ├── utils/
│   ├── styles/
│   └── tests/
├── AGENTS.md
├── README.md
├── package.json
└── .env.example
```

Struktur boleh disesuaikan seperlunya jika tetap memisahkan UI, aturan bisnis, dan akses data. Jangan membuat file implementasi aplikasi hanya dengan menyiapkan paket dokumen SOT.

## 5. Urutan implementasi
1. **Fondasi:** inisialisasi React + Vite, routing, layout, design tokens, komponen dasar, dan pemeriksaan build.
2. **Data master:** manajemen kategori dan produk, validasi, pencarian, filter, dan status.
3. **Persediaan:** stok awal, penyesuaian stok, ambang stok menipis, dan riwayat.
4. **Transaksi:** pemilihan item, kuantitas, total, pencatatan pembayaran, bukti transaksi, dan pengurangan stok yang konsisten.
5. **Dashboard dan laporan:** metrik dari sumber data yang sama, filter tanggal, produk terlaris, cetak/ekspor.
6. **Akun dan akses:** login/logout, pengelolaan akun, dan otorisasi sesuai keputusan backend.
7. **Hardening:** pengujian integrasi, responsivitas, penanganan error, dokumentasi, dan build produksi.

Urutan ini adalah rencana, bukan klaim bahwa modul telah dibuat.

## 6. Aturan bisnis yang perlu diimplementasikan
- Harga dan kuantitas valid; stok tidak boleh negatif.
- Produk nonaktif atau stok tidak cukup tidak dapat dijual.
- Transaksi dihitung dari harga dan kuantitas setiap item.
- Pengurangan stok hanya terjadi setelah transaksi sukses.
- Transaksi dan perubahan stok harus konsisten; cegah pemrosesan ganda.
- Catat riwayat perubahan stok.
- Pertahankan integritas transaksi historis ketika produk/kategori dinonaktifkan atau diarsipkan.
- Dashboard dan laporan memakai definisi periode serta total penjualan yang konsisten.
- Validasi front-end tidak menggantikan validasi backend.

## 7. Strategi pengujian
- Produk: tambah, edit, hapus/arsip, harga, foto, status.
- Kategori: CRUD dan relasi produk.
- Stok: stok awal, masuk/keluar, batas minimum, stok negatif, riwayat.
- Transaksi: perhitungan total, stok cukup/tidak cukup, pembayaran, kegagalan simpan, aksi ganda.
- Dashboard: metrik cocok dengan data.
- Laporan: rentang tanggal, total penjualan, produk terlaris, ekspor/cetak.
- Pengguna: login valid/tidak valid, logout, dan akses terlarang.
- UI: desktop/tablet/mobile, loading, empty state, error state, dan keyboard.
- Build: lint/test/build sesuai scripts proyek yang benar-benar tersedia.

## 8. Tahapan RAD dan gerbang review
1. Perencanaan kebutuhan dan keputusan terbuka.
2. Desain/prototipe untuk umpan balik.
3. Konstruksi iteratif per kelompok modul.
4. Pengujian dan penyempurnaan.
5. Persetujuan perubahan ruang lingkup atau arsitektur sebelum dilakukan.

Pada setiap iterasi, laporkan perubahan, hasil pemeriksaan, keterbatasan, dan keputusan yang masih diperlukan. Jangan mengklaim tes lulus jika belum dijalankan.

## 9. Keputusan terbuka sebelum produksi
- Backend dan database.
- Cara autentikasi serta penyimpanan sesi.
- Ambang stok menipis dan apakah dapat diatur admin.
- Format bukti transaksi dan format ekspor.
- Aturan pembayaran manual, misalnya uang diterima dan kembalian bila diperlukan.
- Apakah peran admin utama diperlukan.

## 10. Kriteria siap rilis
- Ketujuh modul sesuai PRD.
- Aturan transaksi dan stok lulus pengujian.
- Dashboard/laporan konsisten.
- Autentikasi dan otorisasi diterapkan sesuai arsitektur yang dipilih.
- UI responsif dan mengikuti UI-GUIDELINE.
- Pengujian relevan dan build produksi berhasil.
- README menjelaskan cara instalasi, menjalankan, konfigurasi, dan keterbatasan.
