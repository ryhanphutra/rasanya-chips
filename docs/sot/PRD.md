# PRD — RasanyaChips
**Versi:** 1.0  
**Status:** Disetujui  
**Produk:** Sistem Informasi Berbasis Website Menggunakan React Vite dengan Metode RAD pada Toko RasanyaChips

## 1. Ringkasan
RasanyaChips adalah aplikasi web administrasi toko keripik untuk mengelola produk, kategori rasa, stok, transaksi penjualan, laporan, dan akun admin melalui satu antarmuka. Pengembangan menggunakan pendekatan Rapid Application Development (RAD), dengan iterasi dan validasi bertahap.

## 2. Tujuan
- Memusatkan pengelolaan data produk dan kategori rasa.
- Memudahkan pemantauan stok dan riwayat perubahan stok.
- Mempercepat pencatatan transaksi penjualan dan pembuatan bukti transaksi.
- Menyediakan ringkasan dan laporan penjualan yang konsisten.
- Membatasi akses ke fungsi administrasi melalui autentikasi.

## 3. Pengguna dan peran
- **Admin:** mengelola produk, kategori, stok, transaksi, serta laporan.
- **Admin utama (opsional):** mengelola akun dan peran admin lain jika fitur multi-peran diperlukan.

Peran admin utama bersifat opsional dan tidak boleh memperluas ruang lingkup tanpa keputusan eksplisit.

## 4. Ruang lingkup fungsional

### Modul 1 — Dashboard Admin
- Menampilkan jumlah produk.
- Menampilkan jumlah kategori.
- Menampilkan jumlah produk dengan stok menipis.
- Menampilkan jumlah transaksi.
- Menampilkan ringkasan penjualan.
- Angka dashboard harus berasal dari data aplikasi, bukan angka statis setelah integrasi data dilakukan.

### Modul 2 — Manajemen Produk
- Menambah dan melihat daftar produk keripik.
- Mengubah nama, harga, deskripsi, kategori, dan foto produk.
- Menghapus produk dengan konfirmasi dan menjaga integritas riwayat transaksi.
- Mengelola status ketersediaan produk.
- Menyediakan validasi input dan pesan kesalahan yang jelas.

### Modul 3 — Kategori Produk
- Menambah kategori rasa.
- Mengubah nama kategori.
- Menghapus kategori yang tidak digunakan.
- Mengelompokkan produk berdasarkan kategori.
- Sistem harus menangani kategori yang masih terhubung dengan produk dan tidak boleh meninggalkan relasi yang rusak.

### Modul 4 — Manajemen Stok
- Mencatat stok awal produk.
- Menambah dan mengurangi stok.
- Menampilkan stok tersedia.
- Memberi tanda saat stok mencapai atau berada di bawah ambang stok menipis.
- Mencatat riwayat perubahan stok, termasuk perubahan jumlah, waktu, alasan, dan pengguna jika tersedia.
- Jumlah stok tidak boleh menjadi negatif.

### Modul 5 — Transaksi Penjualan
- Memilih produk yang dibeli.
- Menentukan jumlah pembelian.
- Menghitung total harga berdasarkan harga dan kuantitas item.
- Mencatat pembayaran dan tanggal transaksi.
- Membuat bukti transaksi.
- Mengurangi stok secara otomatis setelah transaksi berhasil disimpan.
- Mencegah transaksi ketika produk nonaktif atau stok tidak mencukupi.
- Menjaga agar pengulangan aksi tidak mengurangi stok dua kali.

### Modul 6 — Laporan Penjualan
- Menampilkan riwayat transaksi.
- Menyaring laporan berdasarkan rentang tanggal.
- Menghitung total penjualan menggunakan definisi yang konsisten.
- Menampilkan produk terlaris berdasarkan kuantitas terjual pada periode yang dipilih.
- Menyediakan fungsi cetak atau ekspor laporan.

### Modul 7 — Login dan Pengguna
- Login admin.
- Logout.
- Pengelolaan akun admin.
- Pembatasan akses berdasarkan peran pengguna jika diperlukan.
- Otorisasi produksi harus ditegakkan pada backend, bukan hanya dengan menyembunyikan menu di antarmuka.

## 5. Kebutuhan nonfungsional
- Front-end menggunakan React dan Vite.
- Antarmuka responsif untuk desktop, tablet, dan perangkat seluler.
- Visual mengikuti UI-GUIDELINE RasanyaChips.
- Komponen dapat digunakan kembali dan kode mudah dipelihara.
- Data transaksi dan stok konsisten.
- Validasi input, loading state, empty state, dan error state disediakan.
- Informasi sensitif tidak disimpan secara tidak aman di front-end.
- Pengujian mencakup logika bisnis dan interaksi utama.

## 6. Aturan bisnis inti
- **BR-01:** harga produk tidak boleh negatif.
- **BR-02:** jumlah stok tidak boleh negatif.
- **BR-03:** produk nonaktif atau stok tidak mencukupi tidak dapat dijual.
- **BR-04:** stok dikurangi hanya setelah transaksi berhasil disimpan.
- **BR-05:** satu transaksi yang sama tidak boleh mengurangi stok lebih dari satu kali.
- **BR-06:** perubahan stok dicatat dalam riwayat.
- **BR-07:** produk yang mempunyai riwayat transaksi harus diarsipkan/dinonaktifkan atau dihapus dengan strategi yang menjaga laporan historis.
- **BR-08:** total transaksi merupakan penjumlahan harga item dikalikan kuantitas.
- **BR-09:** periode laporan dan definisi total penjualan harus konsisten.
- **BR-10:** akses fungsi admin mengikuti autentikasi dan otorisasi.

## 7. Di luar ruang lingkup
- Marketplace atau toko online untuk pelanggan.
- Keranjang belanja pelanggan.
- Payment gateway dan pembayaran online otomatis.
- Integrasi kurir, pengiriman, atau pelacakan pesanan.
- Modul supplier, pembelian, atau akuntansi lengkap.
- Fitur lain yang tidak tercantum dalam tujuh modul tanpa persetujuan perubahan ruang lingkup.

## 8. Asumsi dan hal yang belum diputuskan
- Teknologi backend dan database belum ditentukan.
- Local storage hanya boleh dipertimbangkan untuk prototipe lokal, bukan dianggap sebagai penyimpanan produksi multi-pengguna.
- Ambang batas stok menipis perlu ditetapkan sebelum implementasi.
- Format bukti transaksi dan pilihan format ekspor perlu ditetapkan dalam tahap implementasi.
- Pencatatan pembayaran dilakukan admin secara manual; payment gateway tidak termasuk ruang lingkup.
- Detail autentikasi produksi bergantung pada keputusan backend.

## 9. Kriteria penerimaan
- Ketujuh modul tersedia sesuai ruang lingkup.
- Data produk, kategori, dan stok dapat dikelola dengan validasi.
- Transaksi menghitung total dengan benar dan memperbarui stok satu kali.
- Dashboard dan laporan konsisten dengan data transaksi.
- Filter tanggal dan keluaran laporan berfungsi.
- Login/logout dan otorisasi berjalan sesuai keputusan arsitektur.
- Antarmuka mengikuti panduan desain dan responsif.
- Build serta pengujian yang relevan lulus.

## 10. Metode RAD
1. Perencanaan kebutuhan dan penguncian keputusan.
2. Desain serta prototipe untuk ditinjau.
3. Konstruksi iteratif per kelompok modul.
4. Pengujian, evaluasi, dan penyempurnaan.
5. Persetujuan perubahan dilakukan sebelum ruang lingkup atau arsitektur yang disepakati diubah.
