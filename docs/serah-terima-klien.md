# Panduan pertemuan dan serah terima Rojo Safety

Gunakan panduan ini saat bertemu klien. Aplikasi masih disiapkan dari komputer lokal.
Klien memilih, memiliki, dan mengelola akun, kapasitas penyimpanan, serta langganan produksi.
Catat keputusan dan nama penanggung jawab saat pertemuan. Isi kredensial langsung di layanan
atau environment yang dituju.

## 1. Petakan kebutuhan bersama klien

- [ ] Tetapkan tanggal uji, jadwal peralihan, penanggung jawab teknis klien, dan kontak ketika
  layanan terganggu.
- [ ] Konfirmasi akun Anggi sebagai Marketing dan Aurel sebagai Administrator. Tentukan siapa
  yang boleh membuat akun, memberi role, dan menangani pemulihan akun di lingkungan produksi.
- [ ] Minta perkiraan peserta per bulan, ukuran rata-rata dokumen, frekuensi unduh ZIP, dan
  perkiraan pertumbuhan. Gunakan angka itu untuk menentukan kapasitas Drive, backup, dan ZIP.
- [ ] Sepakati apakah produksi mulai kosong atau membawa data lama. Jika membawa data, catat
  rentang dan jenis data, siapa yang menyetujui, dan kapan penerimaan data lama dihentikan.

## 2. Tetapkan kepemilikan dan langganan

Untuk setiap layanan, catat pemilik akun, admin cadangan, pembayar, batas paket, dan tanggal
perpanjangan. Pilih paket setelah kebutuhan dan kuotanya dikonfirmasi bersama klien.

| Layanan | Keputusan saat pertemuan |
| --- | --- |
| Google Workspace dan Google Cloud | Akun penyimpanan, admin organisasi, kapasitas Drive, akses folder induk dan arsip, serta cara menambah kuota. |
| Supabase | Organisasi dan project produksi, kapasitas database dan bucket foto profil, fitur backup dan pemulihan, serta akses admin. |
| Hosting, domain, dan worker ZIP | Platform produksi, pemilik domain, tempat aplikasi dan worker Docker berjalan, serta siapa yang memantau keduanya. |
| R2 privat untuk ZIP | Akun Cloudflare, bucket produksi, kuota, dan lifecycle objek berawalan `zip/`. |
| Email dan SMTP | Alamat pengirim perusahaan, penyedia email, dan admin DNS untuk menyiapkannya pada M14. |

## 3. Sepakati backup dan pengelolaan Drive (M15)

1. Minta klien menentukan batas waktu pemulihan dan jumlah data terbaru yang masih bisa
   ditoleransi jika hilang. Tentukan frekuensi backup, lama simpan, dan
   petugas yang bertanggung jawab berdasarkan kebutuhan itu.
2. Tentukan cakupan backup secara eksplisit. Database menyimpan referensi file, sedangkan
   dokumen peserta dan sertifikat berada di Drive dan foto profil berada di Supabase Storage.
   Tentukan cara memulihkan masing-masing, lokasi salinan, dan siapa yang dapat membukanya.
3. Sepakati akses ke folder induk dan arsip serta pemantauan kuota. Konfirmasi bahwa tata kelola
   produksi mendukung retensi yang sudah disepakati di PRD. Pertahankan pembersihan otomatis
   dalam keadaan nonaktif sampai folder, hasil simulasi, dan backup diverifikasi.
4. Setelah deployment bertahap tersedia, jalankan satu backup dan pulihkan ke lingkungan
   terpisah. Buka satu data peserta beserta dokumen dan foto profil uji. Catat hasil, durasi,
   dan kontak pemulihan. Tandai M15 selesai setelah klien menyetujui kebijakan dan hasilnya.

## 4. Siapkan dan uji lingkungan klien (M17)

### Setup Google Drive dengan OAuth Internal

Gunakan **OAuth Internal** di organisasi Google Workspace klien. Langkah
**External → Publish app** tidak berlaku untuk alur ini, sehingga homepage, URL kebijakan
privasi, dan URL syarat penggunaan (ToS) tidak diperlukan untuk publikasi OAuth Internal.
Isi nama aplikasi, email dukungan, dan kontak pengembang di Branding.

1. Minta admin membuat project Google Cloud **di dalam organisasi Workspace klien** dan
   mengaktifkan **Google Drive API**. Pastikan akun penyimpanan yang akan memberi izin berada
   di organisasi yang sama.
2. Di **Google Auth Platform → Audience**, pilih **Internal**. Tambahkan scope
   `https://www.googleapis.com/auth/drive.file` di **Data Access**, lalu buat OAuth client
   bertipe **Desktop app** di **Clients**. Jika otorisasi diblokir, minta admin Workspace
   memeriksa pengaturan akses OAuth untuk client tersebut.
3. Siapkan checkout terpisah dengan `.env` privat. Isi `GOOGLE_CLIENT_ID` dan
   `GOOGLE_CLIENT_SECRET` milik klien. Kosongkan ID folder induk dan arsip saat menyiapkan
   folder baru. Jalankan perintah berikut dari akar checkout secara berurutan:

   ```sh
   node scripts/setup-drive.mjs auth
   node scripts/setup-drive.mjs folders
   node scripts/setup-drive.mjs check
   ```

   Untuk `auth`, pilih akun penyimpanan Workspace klien di browser. Skrip menyimpan refresh
   token ke `.env`. Perintah `folders` menyiapkan folder privat induk dan arsip, lalu menyimpan
   ID keduanya. Perintah `check` memverifikasi token dan akses ke kedua folder.
4. Masukkan nilai OAuth dan ID folder ke environment aplikasi klien. Pasang nilai OAuth dan
   ID folder arsip pada worker sesuai [panduan deployment](../README.md). Setelah deployment
   uji tersedia, unggah dokumen sintetis dan pastikan file masuk ke folder peserta di Drive
   klien. Buka pratinjaunya dari aplikasi dan periksa bahwa folder tetap berstatus **Dibatasi**.

### Deployment bertahap

1. Siapkan project Supabase, bucket foto profil, bucket ZIP privat, dan hosting milik klien.
   Buat akun Anggi dan Aurel dengan role yang disepakati. Pasang environment pada aplikasi dan
   worker. Terapkan migrasi Prisma pada database klien yang sudah diverifikasi.
2. Deploy aplikasi dan worker untuk uji terbatas. Gunakan data sintetis untuk menguji login
   kedua role, pendaftaran, pengembalian dan pengiriman ulang, notifikasi, unggah dan pratinjau
   dokumen, hasil pelatihan, serta unduh ZIP.
3. Jika klien memilih membawa data lama, lakukan percobaan pemindahan di lingkungan uji.
   Cocokkan jumlah data dan buka sampel dokumen, sertifikat, serta foto profil. Perbarui
   referensi file bila ID berubah. Jadwalkan pemindahan akhir dan pertahankan sumber lama sampai
   klien menyetujui hasilnya.
4. Setelah uji dan pemulihan lulus, aktifkan akses untuk pengguna yang disepakati. Dampingi
   Anggi dan Aurel menjalankan alur masing-masing. Serahkan panduan operasional, daftar pemilik
   layanan, prosedur pemulihan, dan jalur pelaporan masalah untuk masa awal penggunaan.

## Setelah serah terima

- [ ] Catat tanggal persetujuan M15 dan M17 serta keputusan yang masih terbuka.
- [ ] Jadwalkan pemeriksaan awal bersama klien untuk membahas masalah penggunaan, kuota,
  dan hasil tugas backup pertama.
- [ ] Bahas keputusan M18/S5 setelah itu. Tentukan cakupan pembersihan dan data yang boleh
  dihapus sebelum menjalankan tindakan.
