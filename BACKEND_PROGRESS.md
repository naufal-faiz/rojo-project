# BACKEND_PROGRESS — Rojo Safety Admin

Pelacak fase backend. Rujukan: `PRD.md` v0.2 (bagian 10 dan "Peta tugas manual"), aturan kerja di
`AGENTS.md`. Diperbarui: 1 Desember 2026.

Aturan pemakaian:
- Hanya satu fase berstatus **Sedang dikerjakan** pada satu waktu.
- Fase berikutnya baru dimulai setelah semua tugas manual (M-nomor) fase sebelumnya dicentang pemilik.
- Setelah tiap tugas agent, catat ringkasan di bagian Log beserta hasil gerbang
  (lint, tsc, build, check:size).

## Status fase

| Fase | Isi | Status |
|---|---|---|
| B0 | Fondasi dokumen dan skema | Selesai |
| B1 | Auth dan lapisan data (termasuk toast progres) | Selesai |
| B2 | Master Pelatihan dan Kelas, setup Drive | Selesai |
| B3 | Pendaftaran, peserta, dokumen di Drive | Selesai |
| B4 | Antrean dan permohonan | Selesai |
| B5 | Unduhan ZIP dan notifier progres | Selesai |
| B6 | Hasil, sertifikat, riwayat, dashboard | Selesai |
| B7 | Hardening dan go-live | Sedang dikerjakan |

## Checklist tugas manual (hanya pemilik)

**B0**
- [x] M1. PRD v0.2 disetujui. Akun hanya untuk Anggi dan Aurel, dengan satu role.
- [x] M2. Diff dan baseline baru disetujui. Reset hanya diizinkan untuk database development jika perlu.
- [x] M3. Pemilik mengonfirmasi project development dibuat, signup publik nonaktif, dan `.env` terisi.

**B1**
- [x] M4. Pemilik mengonfirmasi Anggi dan Aurel berhasil login dan membuka daftar Pelatihan.

**B2**
- [x] M5. OAuth development **External → Testing** dan pembaruan access token terverifikasi.
- [x] M6. Folder induk dan arsip development terverifikasi. Kuota tersisa sekitar 382 GB untuk uji sintetis.

**B3**
- [x] M7. Pemilik mengonfirmasi uji unggah lulus selain tampilan progres. Tampilan diperbaiki dan diuji di Chrome.
- [x] M8. KTP dan ijazah disimpan 5 tahun sejak diunggah. Persetujuan melalui pakta integritas fisik.

**B4**
- [x] M9. Pemilik mengonfirmasi UAT Anggi dan Aurel lulus dari pendaftaran sampai permohonan.
- [x] M10. Pemilik mengonfirmasi alur B4 berjalan di Vercel Preview.

**B5**
- [x] M11. Setup Railway Free atau Trial dan R2 privat, lalu uji ZIP sekitar 30 peserta sintetis
  (waktu, progres, tutup tab, dua unduhan bersamaan).

**B6**
- [x] M12. UAT 2 dengan sertifikat asli (hasil, nomor, masa berlaku, scan, Riwayat Kegiatan)

**B7**
- [ ] M13. DNS, SSL, firewall, `.env` produksi di VPS
- [ ] M14. Penyedia email produksi (SMTP) untuk Supabase Auth
- [ ] M15. Kebijakan backup database dan pengelolaan folder Drive bersama klien.
- [x] M16. Uji browser sudah dilakukan oleh pemilik. Temuan lanjutan dicatat selama penggunaan.
- [ ] M17. Serah terima Drive ke Workspace klien (**Internal**), go-live, dan pelatihan Anggi dan Aurel.
- [ ] M18. Bahas keputusan fase pembersihan akhir (S5) setelah serah terima.

M15 dan M17 disiapkan saat pertemuan klien dan dilanjutkan dalam deployment bertahap.
Gunakan [panduan pertemuan dan serah terima](docs/serah-terima-klien.md) untuk mencatat
kebutuhan, kepemilikan layanan, langganan, backup, dan hasil verifikasi klien.

## Keputusan terbuka (salinan ringkas dari PRD bagian 11)

- [x] Marketing dan atasan belum perlu akun. Anggi dan Aurel memakai satu role.
- [x] Hapus permanen file Drive yang masih berada di arsip setelah 30 hari.
- [ ] Spesifikasi VPS dan jadwal staging
- [ ] Paket penyimpanan Google dan pemilik akun bersama
- [x] Isi dashboard: antrean, permohonan berjalan, dan permohonan mendatang.

## Log

### 2026-12-01 — B0: dokumen disiapkan
- Ditambahkan: `PRD.md` v0.2, pembaruan `AGENTS.md` (Drive, toast progres, bagian Backend), `README.md`,
  `.env.example`, dan berkas ini.
- Saat pencatatan awal, diff skema dan migrasi baseline belum disiapkan.

### 2026-12-01 — B0: usulan M2 siap ditinjau
- M1 disetujui pemilik. Anggi dan Aurel memakai satu role.
- Diff skema dan SQL baseline disiapkan untuk ditinjau di M2.
- SQL berhasil dijalankan di PostgreSQL sementara (PGlite). RLS dan indeks antrean teruji.
- Lint, tsc, dan build terhalang instalasi dependensi. Pemeriksaan ukuran ekuivalen di PowerShell lulus.

### 2026-12-01 — B0: baseline disetujui dan dipasang di repo
- Skema dan baseline yang disetujui menggantikan skema dan tiga migrasi lama.
- Konfigurasi CLI dipindahkan ke `prisma.config.ts` agar Prisma memuat `DIRECT_URL` dari `.env`.
- Penerapan ke database menunggu M3. Belum ada migrasi atau reset database.

### 2026-12-01 — B0: koneksi M3 terverifikasi
- `DIRECT_URL` dan `DATABASE_URL` berhasil login dan konsisten dengan URL project.
- Target memiliki tiga migrasi lama dan data di 11 tabel aplikasi. Baseline menunggu
  konfirmasi bahwa target tersebut memang database development yang boleh dikosongkan.

### 2026-12-01 — B0 selesai, B1 dimulai
- Pemilik mengonfirmasi target development dan mengizinkan penghapusan data lama.
- Reset dan baseline berhasil. Riwayat Prisma, 10 tabel dengan RLS tanpa policy, dan indeks antrean terverifikasi.

### 2026-12-01 — B1: auth dan fondasi data siap untuk M4
- Guard dashboard, modal sesi habis, dan peta pesan galat login memakai Supabase Auth.
- Daftar Pelatihan dan Kelas membaca Prisma. Mutasi Pelatihan dan Kelas masuk B2.
- Toast mendukung progres, aksi, batas tiga item, deduplikasi hasil, dan jeda saat hover.
- Helper transaksi soft delete dan restore disiapkan untuk aksi mutasi B2.
- Lint, tsc, build, dan ukuran ekuivalen PowerShell lulus. Smoke test redirect dan sesi habis lulus.
- Menunggu pemilik membuat dan menguji akun Anggi dan Aurel (M4).

### 2026-12-01 — B1 selesai, B2 siap untuk M5 dan M6
- Pemilik mengonfirmasi login Anggi dan Aurel serta akses daftar Pelatihan.
- CRUD Pelatihan dan Kelas memakai Prisma, termasuk paginasi server, guard hapus, dan Urungkan.
- Skrip `node scripts/setup-drive.mjs` mendukung `auth`, `folders`, dan `check`.
- Uji CRUD, guard, restore, dan paginasi lulus dalam transaksi rollback di Supabase development.
- Uji tiruan pembuatan ulang folder, validasi folder arsip, dan akses publik lulus.
- Lint, tsc, build, dan pemeriksaan ukuran ekuivalen PowerShell lulus.
- Koneksi Google Drive nyata menunggu setup OAuth dan folder oleh pemilik (M5 dan M6).

### 2026-12-01 — B2 selesai, B3 menunggu keputusan M8
- `node scripts/setup-drive.mjs check` lulus untuk token, folder induk, dan arsip development.
- Kapasitas akun produksi klien ditinjau saat serah terima. Proyeksi PRD 700 GB–1 TB per tahun.
- Pemilik menetapkan masa simpan 5 tahun dan persetujuan melalui pakta integritas fisik.
  B3 menunggu konfirmasi tanggal awal masa simpan.

### 2026-12-01 — M8 selesai, B3 dibuka
- Pemilik mengonfirmasi masa simpan KTP dan ijazah dihitung sejak masing-masing dokumen diunggah.
- M7 tetap terbuka untuk uji unggah dengan file sintetis.

### 2026-12-01 — B3 siap diuji di M7
- Master peserta dan pendaftaran memakai Prisma, termasuk pencarian NIK, perusahaan/cabang
  inline, paginasi server, dan pengecekan kelengkapan serta duplikasi saat masuk antrean.
- Unggah lima jenis dokumen melalui server dengan validasi, progres, batal/coba lagi, pratinjau
  berautentikasi, dan penggantian pending sebelum file lama dipindahkan ke arsip.
- Uji integrasi dengan Supabase development di-rollback dan memakai respons Drive tiruan.
  Drive development menerima inisialisasi sesi unggah tanpa file dikirim.
- Lint, tsc, build, dan pemeriksaan ukuran ekuivalen PowerShell lulus.
- Menunggu M7 untuk verifikasi unggah dan pratinjau dari browser ke Drive development.

### 2026-12-01 — M7 lulus, B3 selesai
- Pemilik mengonfirmasi alur unggah M7 lulus dan melaporkan progres tertutup modal.
- Toast dirender pada body. Bar biru, persentase, dan Batal berada dalam satu Alert.
- Uji Chrome pada ukuran desktop dan ponsel memverifikasi progres di atas modal serta tombol
  Batal dan Coba lagi. Lint, tsc, build, dan pemeriksaan ukuran ekuivalen PowerShell lulus.

### 2026-12-01 — Penyempurnaan tampilan penggantian dokumen
- File aktif dan pengganti diberi label terpisah. Tombol Batal dan Ganti file dirapikan.
- Uji Chrome pada desktop dan ponsel, lint, tsc, build, dan pemeriksaan ukuran PowerShell lulus.

### 2026-12-01 — B4 siap untuk M9
- Antrean dan permohonan membaca Prisma dengan pencarian dan paginasi server.
- Aurel dapat mengedit atau mengembalikan pendaftaran dengan catatan, membuat dan mengedit
  permohonan serta sesi, memilih peserta, mengeluarkan peserta, dan membatalkan permohonan.
- Jika peserta sudah punya pendaftaran SIAP lain, pengeluaran atau pembatalan ditolak secara
  atomik agar indeks unik antrean tetap terpenuhi.
- Uji integrasi di Supabase development (rollback), smoke test guard, lint, tsc, build, dan
  pemeriksaan ukuran ekuivalen PowerShell lulus.
- B6 perlu menetapkan pencatatan riwayat peserta pada permohonan batal. Relasi aktif B4 dilepas
  ketika pendaftaran kembali ke antrean.
- Menunggu M9 dan M10 sebelum B5.

### 2026-12-01 — M9 lulus
- Pemilik mengonfirmasi alur M9 lulus. M10 tetap terbuka.
- Query satu transaksi Prisma dijalankan berurutan. Uji read-only di Supabase development
  mereproduksi peringatan pg pada adapter lama dan lulus tanpa peringatan pada adapter baru.
- Aksi Kelola memakai warna hijau dan Batalkan tetap merah di tabel permohonan.
- Lint, tsc, build, dan pemeriksaan ukuran ekuivalen PowerShell lulus.

### 2026-12-01 — M10 lulus, penyempurnaan unggahan
- Pemilik mengonfirmasi alur B4 berjalan di Vercel Preview.
- Unggah per jenis dokumen berjalan paralel. Progres browser dan tahap Drive dibedakan.
- Folder baru memakai `Data Peserta/<UUID>`. Folder lama dipindahkan saat unggahan berikutnya.
- Uji Chrome dengan XHR tiruan dan uji pemindahan folder dengan Drive tiruan lulus.

### 2026-12-01 — Tampilan progres unggah disesuaikan
- Bar persentase kembali memakai rentang 0–95% hingga server mengonfirmasi hasil unggahan.

### 2026-12-01 — B5 dimulai
- Pemilik menyetujui Vercel untuk aplikasi, worker Docker di Railway Free atau Trial untuk
  staging, dan R2 privat untuk ZIP sementara. Worker bisa dipindahkan ke VPS klien.

### 2026-12-01 — Implementasi B5 siap untuk M11
- Antrean dan Permohonan menyediakan unduhan ZIP dengan progres, pembatalan, dan riwayat.
  Worker memakai tabel `TugasUnduh` yang sudah ada dan menyimpan hasil sementara ke R2 privat.
- Lint, tsc, build, dan pemeriksaan ukuran ekuivalen PowerShell lulus. Uji ZIP sintetis, retry,
  checksum, metadata R2 tiruan, dan klaim job di tabel sementara Supabase development lulus.
- Uji image Docker serta alur Vercel, Railway, dan R2 menunggu konfigurasi staging M11.

### 2026-12-02 — M11 lulus, B6 dimulai
- Pemilik mengonfirmasi M11 lulus dan unduhan ZIP dimulai otomatis di Vercel Preview.
- Pemilik memilih tiga angka untuk dashboard dan ringkasan untuk permohonan batal.

### 2026-12-02 — Implementasi B6 siap untuk M12
- Dashboard membaca angka antrean, permohonan berjalan, dan permohonan mendatang dari Supabase.
- Riwayat menampilkan permohonan selesai dan ringkasan yang batal. Hasil dan detail sertifikat
  dapat disimpan terpisah. Scan disimpan di Drive privat dan penggantian memakai konfirmasi arsip.
- Uji database development dengan rollback mencakup filter riwayat dan hasil opsional. Uji
  unggah, pembatalan, dan penggantian scan memakai Drive tiruan.
- Pemilik menjalankan M12 untuk memverifikasi alur browser dan Drive sebelum B7.

### 2026-12-02 — M12 lulus, B7 dimulai
- Pemilik mengonfirmasi penyimpanan hasil sekaligus berhasil di Vercel Preview dan M12 lulus.
- Pemilik menyetujui pemulihan nama UUID jika checksum cocok dan unggah pengganti jika file
  hilang atau berubah. File arsip yang sudah memenuhi syarat dihapus setelah 30 hari.

### 2026-12-02 — Sinkronisasi dan arsip Drive B7
- Master Peserta dapat memeriksa dokumen aktif, memulihkan nama, dan mengarahkan unggah ulang.
- Script arsip hanya memproses dokumen berstatus arsip yang sudah 30 hari, masih berada di
  folder arsip, dan tidak dipakai data aktif. Uji sinkronisasi dan pembersihan memakai Drive
  dan database tiruan. Jadwal produksi menunggu M15 dan verifikasi folder produksi.

### 2026-12-02 — Konfigurasi VPS siap untuk M13
- Compose menyiapkan Next.js, worker ZIP, dan Caddy. Panduan DNS, migrasi produksi, environment,
  HTTPS, cron arsip, serta persiapan SMTP, backup, dan serah terima ada di README.
- Konfigurasi Compose tervalidasi dengan nilai dummy. Build image dan uji HTTPS di VPS menunggu
  VPS, domain, dan environment produksi dari pemilik.
