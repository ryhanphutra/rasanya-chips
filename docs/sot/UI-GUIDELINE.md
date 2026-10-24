# UI-GUIDELINE — RasanyaChips
**Versi:** 1.0  
**Status:** Disetujui  
**Arah visual:** Modern futuristic SaaS, orange + putih, aksen kuning

## 1. Prinsip desain
- Modern SaaS: layout rapi, sidebar, ringkasan kartu, tabel, formulir, dan grafik.
- Futuristik minimal: radius lembut, pembatas tipis, ikon konsisten, dan ruang kosong yang cukup.
- Berorientasi operasional: stok, transaksi, dan penjualan mudah ditemukan.
- Tidak menambah halaman atau fitur di luar tujuh modul PRD.
- Prioritaskan keterbacaan, aksesibilitas, dan responsivitas daripada dekorasi.

## 2. Palet warna
| Token | Nilai | Penggunaan |
|---|---|---|
| `--color-primary` | `#F97316` | Tombol utama, ikon aktif, identitas brand |
| `--color-primary-hover` | `#EA580C` | Hover/fokus tombol utama |
| `--color-white` | `#FFFFFF` | Kartu dan permukaan utama |
| `--color-yellow-soft` | `#FEF3C7` | Aksen dan peringatan ringan |
| `--color-background` | `#FFF7ED` | Latar halaman hangat |
| `--color-text` | `#1F2937` | Teks utama |
| `--color-muted` | `#6B7280` | Teks sekunder |
| `--color-border` | `#E5E7EB` | Garis pembatas |
| `--color-success` | `#16A34A` | Status berhasil/tersedia |
| `--color-warning` | `#D97706` | Stok menipis/peringatan |
| `--color-danger` | `#DC2626` | Kesalahan/stok habis |

Status tidak boleh dibedakan dengan warna saja; sertakan label atau ikon.

## 3. Tipografi
- Font utama: Inter, dengan fallback sans-serif.
- Judul halaman: 24–28 px, semibold.
- Judul kartu: 14–16 px, medium.
- Teks isi: 14 px.
- Label tabel: 12–13 px.
- Gunakan hierarki tipografi konsisten dan hindari terlalu banyak bobot font.

## 4. Layout dan spacing
- Desktop: sidebar sekitar 248 px, header halaman, dan area konten fleksibel.
- Tablet: sidebar ringkas atau drawer; kartu statistik dua kolom bila sesuai.
- Mobile: navigasi ringkas, kartu satu kolom, tabel dapat digulir horizontal atau memakai tampilan alternatif yang tetap menjaga informasi.
- Radius kartu: 12–16 px.
- Tinggi input dan tombol: sekitar 40–44 px.
- Gunakan kelipatan spacing 4 px.
- Bayangan tipis dan seperlunya; gunakan border untuk struktur utama.

## 5. Navigasi
Urutan menu:
1. Dashboard
2. Manajemen Produk
3. Kategori Produk
4. Manajemen Stok
5. Transaksi Penjualan
6. Laporan Penjualan
7. Pengguna & Akun

Sidebar menandai menu aktif dengan latar orange lembut, ikon, dan indikator aktif. Di layar sempit sidebar berubah menjadi drawer atau navigasi ringkas.

## 6. Komponen
- **Primary button:** orange, teks putih, satu aksi utama per konteks bila memungkinkan.
- **Secondary button:** latar putih, border netral.
- **Form field:** label di atas, placeholder deskriptif, validasi dekat field.
- **Data table:** header konsisten, pencarian/filter bila relevan, aksi per baris, empty state.
- **Status badge:** tersedia, menipis, habis, nonaktif, berhasil, gagal.
- **Modal/dialog:** untuk konfirmasi atau tindakan singkat; hindari alur panjang di modal.
- **Toast/feedback:** pesan berhasil atau gagal yang jelas.
- **Loading state:** skeleton atau indikator proses.
- **Empty state:** penjelasan singkat dan aksi relevan.
- **Charts:** label jelas, tooltip bila perlu, dan tidak mengandalkan warna saja.

## 7. Panduan tiap modul
### Modul 1 — Dashboard Admin
- Kartu jumlah produk, kategori, stok menipis, dan transaksi.
- Ringkasan penjualan dengan periode yang jelas.
- Daftar stok yang perlu diperhatikan dan/atau tren penjualan.
- Data harus berasal dari sumber data aplikasi; angka pada prototipe diberi label data contoh.

### Modul 2 — Manajemen Produk
- Tabel berisi foto, nama, kategori, harga, stok, status, dan aksi.
- Tombol “Tambah Produk” menjadi aksi utama.
- Form tambah/edit memvalidasi nama, harga, kategori, deskripsi, foto, dan status.
- Hapus harus melalui konfirmasi dan menjaga data historis.

### Modul 3 — Kategori Produk
- Tabel atau kartu kategori, jumlah produk terkait, dan aksi.
- Kategori yang masih digunakan tidak boleh dihapus tanpa penanganan relasi.

### Modul 4 — Manajemen Stok
- Menampilkan stok tersedia dan batas minimum.
- Aksi stok masuk/keluar dengan jumlah dan alasan.
- Riwayat perubahan berisi waktu, perubahan jumlah, alasan, dan pengguna jika tersedia.
- Status menipis dan habis harus jelas.

### Modul 5 — Transaksi Penjualan
- Area pemilihan produk dan kuantitas.
- Ringkasan item, subtotal/total, pembayaran, dan tanggal.
- Tombol konfirmasi dengan status proses untuk mencegah klik berulang.
- Bukti transaksi tampil setelah transaksi sukses; kegagalan tidak boleh memberi kesan transaksi berhasil.

### Modul 6 — Laporan Penjualan
- Filter rentang tanggal yang mudah digunakan.
- Riwayat transaksi, total penjualan, dan produk terlaris.
- Tombol cetak/ekspor terlihat tetapi tidak mendominasi.
- Periode dan definisi metrik harus ditampilkan secara jelas.

### Modul 7 — Login dan Pengguna
- Form login ringkas, label yang jelas, dan pesan kesalahan yang tidak membocorkan informasi sensitif.
- Profil dan pengelolaan akun mengikuti peran.
- Keamanan akses harus ditegakkan oleh sistem autentikasi/backend, bukan UI saja.

## 8. Aksesibilitas
- Pastikan kontras teks dan latar memadai.
- Semua input memiliki label yang dapat diakses.
- Tombol dan navigasi dapat dioperasikan dengan keyboard.
- Fokus keyboard terlihat.
- Status disampaikan dengan teks/ikon selain warna.
- Gunakan nama aksi yang jelas dan pesan kesalahan yang dapat dipahami.

## 9. Responsivitas
- Uji minimal pada viewport ponsel, tablet, dan desktop.
- Hindari overflow horizontal halaman secara keseluruhan.
- Tabel boleh memiliki area scroll yang terkontrol.
- Dialog dan formulir tetap dapat digunakan pada layar kecil.

## 10. Batasan
Panduan ini hanya mencakup tujuh modul yang telah disetujui. Tidak mencakup marketplace, portal pelanggan, payment gateway, pengiriman, atau modul lain di luar PRD.
