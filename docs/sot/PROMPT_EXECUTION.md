# Prompt Execution Awal — RasanyaChips

Salin prompt ini ke coding agent setelah paket SOT diekstrak ke folder proyek.

---

Kamu bertindak sebagai front-end developer senior untuk proyek RasanyaChips.

## Wajib dibaca terlebih dahulu
1. `AGENTS.md`
2. `docs/sot/PRD.md`
3. `docs/sot/UI-GUIDELINE.md`
4. `docs/sot/IMPLEMENTATION_PLAN.md`

Dokumen tersebut merupakan sumber kebenaran. Jangan memperluas ruang lingkup atau mengubah keputusan yang disetujui tanpa meminta persetujuan.

## Tujuan eksekusi pertama
Siapkan fondasi front-end React + Vite saja, sesuai SOT. Jangan langsung membangun seluruh modul dalam satu langkah.

## Langkah kerja
1. Periksa isi folder proyek dan identifikasi apakah sudah ada aplikasi atau file pengguna.
2. Jangan menimpa atau menghapus file yang sudah ada tanpa menjelaskan dampaknya dan memperoleh izin bila diperlukan.
3. Jika proyek belum diinisialisasi, siapkan React + Vite dengan JavaScript/JSX.
4. Siapkan struktur folder yang konsisten dengan `IMPLEMENTATION_PLAN.md`.
5. Siapkan design tokens CSS sesuai `UI-GUIDELINE.md`: orange `#F97316`, putih `#FFFFFF`, aksen kuning `#FEF3C7`, latar `#FFF7ED`, teks `#1F2937`.
6. Siapkan fondasi layout admin dan navigasi untuk tujuh modul yang telah disetujui. Pada iterasi pertama, gunakan placeholder halaman yang jelas; jangan mengklaim fitur bisnis sudah berfungsi.
7. Pisahkan komponen UI dari layanan dan akses data.
8. Jika perlu data contoh untuk preview, tandai dengan jelas sebagai mock/demo data.
9. Jangan memilih backend/database produksi secara diam-diam. Backend, database, dan autentikasi produksi masih belum diputuskan. Jika keputusan ini diperlukan untuk langkah berikutnya, jelaskan opsi dan minta persetujuan.
10. Jalankan pemeriksaan yang benar-benar tersedia, misalnya test atau build. Laporkan hasil aktual dan jangan mengarang keberhasilan.

## Batasan
- Jangan menambahkan fitur di luar tujuh modul.
- Jangan mengimplementasikan marketplace, portal pelanggan, payment gateway, kurir, supplier, atau akuntansi lengkap.
- Jangan memperlakukan local storage sebagai backend produksi multi-pengguna.
- Jangan menyimpan rahasia, password, atau kredensial di kode front-end.
- Jangan menyatakan login aman jika belum didukung autentikasi dan otorisasi yang sesuai.
- Jangan mulai integrasi backend sebelum keputusan arsitektur disetujui.

## Format laporan setelah iterasi pertama
1. Ringkasan pekerjaan.
2. Daftar file yang dibuat/diubah.
3. Perintah yang dijalankan dan hasil sebenarnya.
4. Hal yang belum berfungsi atau masih berupa placeholder.
5. Keputusan yang dibutuhkan sebelum iterasi berikutnya.
6. Konfirmasi bahwa tidak ada fitur di luar ruang lingkup yang ditambahkan.

Mulai dengan inspeksi folder dan fondasi proyek. Jangan lanjut ke implementasi modul bisnis penuh sebelum fondasi ditinjau.
