# PRD v0.2 — Rojo Safety Admin (Fase Backend)

Pemilik: Naufal · Diperbarui: 1 Desember 2026 · Status: Draft v0.2 · Menggantikan PRD v0.1 (4 Oktober 2026)

Dokumen ini adalah sumber kebenaran untuk **APA** yang dibangun. **BAGAIMANA** (aturan kode dan UI) ada di `AGENTS.md`. Kontrak data ada di `prisma/schema.prisma`. Status pengerjaan dan checklist tugas manual ada di `BACKEND_PROGRESS.md`.

Penanda yang dipakai:
- **[MANUAL]** dikerjakan Naufal sendiri tanpa agent (akses akun, rahasia, server, atau pengujian nyata).
- **[PERSETUJUAN]** agent menyiapkan, Naufal wajib menyetujui sebelum lanjut.
- **[BELUM DIPUTUSKAN]** jangan diimplementasikan sampai dijawab.

## 0. Aturan untuk agent

1. Kerjakan hanya fase berstatus "Sedang dikerjakan" di `BACKEND_PROGRESS.md`. Fitur lain tidak dikerjakan walau terlihat berguna.
2. Jika ada konflik atau ambiguitas, berhenti dan tanya. Jangan menebak aturan bisnis.
3. Item **[BELUM DIPUTUSKAN]** tidak diimplementasikan.
4. `prisma/schema.prisma` adalah kontrak. Perubahan hanya setelah menunjukkan diff dan mendapat persetujuan eksplisit.
5. Jangan meminta, menulis, atau mencetak secret (kunci Supabase, `DATABASE_URL`, kredensial Google) di chat, log, commit, atau variabel `NEXT_PUBLIC_*`. Cukup perbarui `.env.example` dan beri tahu Naufal variabel apa yang harus diisi.
6. Larangan era refactor "jangan hubungkan ke Prisma atau Supabase" dicabut mulai fase B1. Gaya UI v2 tetap berlaku: modal, `ConfirmDialog`, input `h-9`, tabel padat, tanpa gradien dekoratif.
7. Fase berikutnya tidak dimulai sebelum tugas **[MANUAL]** fase sebelumnya dikonfirmasi selesai oleh Naufal.
8. Setelah tiap tugas jalankan `npm run lint`, `npx tsc --noEmit`, `npm run build`, dan `npm run check:size`, lalu ringkas perubahan.

## Peta tugas manual Naufal

Semua tugas yang tidak bisa diwakilkan agent, berurutan menurut fase. Detail fase ada di bagian 10, status centang ada di `BACKEND_PROGRESS.md`.

**Fase B0 (fondasi)**
- M1. Baca dan setujui PRD ini. Jawab pertanyaan terbuka yang bertanda wajib di bagian 11.
- M2. Setujui diff skema dan keputusan membuat migrasi baseline baru (menggantikan migrasi lama). Ini juga izin untuk mereset database development.
- M3. Buat project Supabase untuk development, nonaktifkan signup publik, lalu isi `.env` lokal sendiri (`DATABASE_URL`, `DIRECT_URL`, kunci Supabase, service role key). Jangan menempelkan nilainya ke chat.

**Fase B1 (auth dan data baca)**
- M4. Buat akun login Anggi dan Aurel di Supabase Auth, lalu uji login masing-masing.

**Fase B2 (master Pelatihan), mulai lebih awal karena banyak menunggu**
- M5. Setup Google Drive: buat project di Google Cloud Console, aktifkan Drive API, isi OAuth consent screen, ubah status aplikasi ke production (agar refresh token tidak kedaluwarsa), buat OAuth client, jalankan skrip penukar token yang disediakan agent, dan simpan refresh token di `.env`. Detail cakupan izin dan status verifikasi harus dicek di dokumentasi Google saat pengerjaan.
- M6. Pastikan kapasitas akun Google (perkiraan klien 700 GB sampai 1 TB per tahun) dengan paket penyimpanan yang sesuai, lalu buat folder induk di Drive dan catat ID-nya di `.env`.

**Fase B3 (pendaftaran dan upload)**
- M7. Uji upload dengan file nyata: PDF dan gambar mendekati 3 MB, file ditolak (tipe salah, terlalu besar), dan koneksi diputus di tengah upload.
- M8. Bicarakan dengan pihak Rojo Safety soal data pribadi (KTP, ijazah): lama penyimpanan dan persetujuan peserta. Hasilnya dicatat di bagian 11.

**Fase B4 (antrean dan permohonan)**
- M9. Uji coba alur oleh Anggi dan Aurel (UAT 1): pendaftaran, antrean, kembalikan dengan catatan, buat permohonan, batalkan permohonan.
- M10. Uji alur B4 di Vercel Preview. Worker ZIP staging disiapkan terpisah di B5.

**Fase B5 (job ZIP)**
- M11. Siapkan Railway Free atau Trial dan bucket R2 privat untuk staging. Uji ZIP dengan data
  sintetis sekitar 30 peserta, ukur waktu, lalu uji tutup tab dan dua unduhan bersamaan.

**Fase B6 (hasil, sertifikat, riwayat)**
- M12. UAT 2 dengan sertifikat asli: isi hasil, nomor dan masa berlaku sertifikat, unggah scan, lalu cek Riwayat Kegiatan.

**Fase B7 (hardening dan go-live)**
- M13. Atur DNS, SSL, firewall, dan `.env` produksi di VPS. Pasang kredensial produksi sendiri.
- M14. Pasang penyedia email produksi (SMTP) untuk Supabase Auth, menggantikan SMTP pribadi untuk development.
- M15. Tetapkan kebijakan backup: database Supabase dan pengelolaan folder Drive (siapa boleh membuka akun Google bersama).
- M16. Uji klik langsung di browser yang belum pernah diuji: paging lebih dari 12 baris, durasi toast, dan pembukaan PDF.
- M17. Go-live dan pelatihan singkat untuk Anggi dan Aurel.
- M18. Putuskan nasib fase pembersihan akhir (S5) yang selama ini ditahan.

## 1. Ringkasan dan perubahan dari v0.1

Rojo Safety Admin adalah aplikasi admin internal untuk mendata peserta pelatihan K3 dan menyiapkan berkas permohonan. Sistem tidak terintegrasi dengan temanK3 dan tidak mengelola invoice atau resi.

Kondisi awal fase ini: frontend v2 selesai dan sudah dirapikan (refactor fase 0 sampai 7, `check:size` bersih untuk seluruh `src/`), tetapi seluruh data masih dari `lib/mock`. Belum ada API route atau server action, dan folder migrasi masih berisi skema lama.

Perubahan dari PRD v0.1 yang kini resmi:
- Migrasi data Excel dicabut. Data dimulai dari nol.
- Master Perusahaan, PIC, dan PendaftaranPerusahaan dicabut. Perusahaan dipilih atau dibuat langsung di form peserta.
- Alur baru: pendaftaran peserta, antrean, lalu permohonan (mengikuti alur temanK3).
- Tingkatan diganti nama menjadi Kelas.
- Dokumen peserta disimpan di Google Drive, bukan Supabase Storage.
- Ditambahkan unduhan ZIP berbasis job dengan progress persentase, dan notifier toast yang kontekstual.

## 2. Tujuan

- G1. Satu tempat pendaftaran peserta beserta 5 dokumen, dengan dokumen lama dipakai ulang tanpa upload ulang.
- G2. Alur pendaftaran, antrean, lalu permohonan yang konsisten dan bisa dibatalkan tanpa kehilangan data.
- G3. Dokumen tersimpan di Google Drive dengan database hanya menyimpan referensi, karena volume media diperkirakan 700 GB sampai 1 TB per tahun.
- G4. Unduhan ZIP selalu terasa cepat: respons langsung, progress persentase, dan tidak macet di UI walau prosesnya lama di Drive.
- G5. Notifier yang menjelaskan konteks: apa yang terjadi, penyebabnya, dan langkah berikutnya.
- G6. Data tidak hilang karena salah klik (soft delete dan restore). File lama tidak dihapus dari penyimpanan sebelum pengguna mengonfirmasi.
- G7. Hasil peserta, nomor dan masa berlaku sertifikat, serta scan sertifikat tercatat dan bisa dicari di Riwayat Kegiatan.

## 3. Pengguna

- **Anggi — Marketing:** membuat, mengurus, dan mengirim pendaftaran ke antrean. Di luar
  Pendaftaran, akses Marketing sebatas melihat.
- **Aurel — Administrator:** edit dan hapus data, mengembalikan pendaftaran dari antrean,
  mengelola permohonan, mengunduh ZIP, serta mencatat hasil dan sertifikat.
- Hak membuat dan mengirim pendaftaran ke antrean khusus Marketing. Kedua role dapat melihat
  status dan mengelola akun masing-masing. Pengecekan izin di server memakai `bolehMelakukan`.
- Akun yang berada dalam cakupan saat ini adalah Anggi dan Aurel.
- Peserta dan perusahaan klien tidak mengakses sistem.

## 4. Alur domain (tetap, tidak boleh diubah tanpa persetujuan)

1. **Pendaftaran:** data peserta dan 5 dokumen (KTP, ijazah, pas foto, surat kerja, pakta integritas). Peserta dicari dari master dengan NIK sebagai kunci identitas.
2. **Status pendaftaran:** DRAFT, SIAP, (DIKEMBALIKAN lalu SIAP), DIPAKAI. Antrean adalah pendaftaran berstatus SIAP, bukan tabel terpisah.
3. **Permohonan** dibuat setelah itu. Pesertanya dipilih dari antrean. Satu pendaftaran hanya untuk satu permohonan. Permohonan batal atau peserta dikeluarkan berarti kembali ke antrean.
4. Status permohonan yang disimpan hanya AKTIF, DITUNDA, DIBATALKAN. Belum mulai, berjalan, dan selesai dihitung dari tanggal sesi.
5. **Pakta integritas** selalu diunggah baru per pendaftaran. Dokumen lain boleh dipakai ulang dengan pengingat untuk crosscheck.
6. Perusahaan tanpa UI master. Depot atau cabang tampil "PT A - Banjar", kantor pusat tanpa label.

## 5. Keputusan yang sudah final

- Infrastruktur staging: aplikasi Next.js di Vercel, Supabase (Postgres dan Auth), Google Drive
  untuk dokumen asli, dan worker Docker di Railway Free atau Trial dengan bucket R2 privat untuk
  ZIP sementara. Pada serah terima, worker yang sama dapat dijalankan di VPS klien.
- ID memakai UUID. NIK adalah kunci identitas peserta.
- Soft delete di seluruh sistem. Hapus diblokir selama masih ada turunan aktif, kecuali Master
  Peserta. Restore hanya bila parent aktif.
- Semua akses data lewat server. Tidak ada query data dari browser.
- File yang dihapus atau diganti: file lama dipindah ke folder arsip di Drive dan tidak dihapus permanen sebelum pengguna mengonfirmasi.
- Riwayat Kegiatan berisi permohonan selesai atau dibatalkan, dengan hasil peserta, nomor dan masa berlaku sertifikat, dan scan sertifikat.
- Unduhan ZIP memakai job latar belakang, bukan satu request yang menunggu.

## 6. Scope

**Dalam scope:** login, master Pelatihan dan Kelas, master Peserta, pendaftaran dan dokumen, antrean, permohonan dan sesi, hasil dan sertifikat, Riwayat Kegiatan, unduhan ZIP dengan progress, notifier, integrasi Drive, dashboard data nyata.

**Di luar scope (jangan dikerjakan):** invoice dan resi, integrasi temanK3 atau BNSP, migrasi data Excel, role dan permission granular, portal peserta atau perusahaan, log riwayat revisi temanK3.

## 7. Kebutuhan fungsional

### FR-AUTH
- Login email dan password lewat Supabase Auth. Semua route `(dashboard)` wajib sesi aktif, jika tidak diarahkan ke `/auth/signin`.
- Signup publik nonaktif. Akun dibuat manual oleh Naufal.
- Sesi habis ditangani dengan modal yang mengarahkan login ulang, bukan toast.

### FR-TRAINING (`/master/training`)
- CRUD Training. Kelas ditambah inline di halaman ini (tidak ada halaman Kelas terpisah).
- Hapus Training diblokir selama punya Kelas aktif. Hapus Kelas diblokir selama dipakai permohonan aktif.

### FR-PENDAFTARAN (`/pendaftaran`) dan master Peserta (`/master/peserta`)
- Field wajib: NIK, nama, tempat dan tanggal lahir, jenis kelamin. Field lain opsional. Perusahaan dan jabatan boleh kosong.
- Saat NIK diisi dan keluar dari field (blur), server mengecek master. Jika peserta sudah ada, form terisi otomatis dan dokumen lama ditawarkan untuk dipakai ulang dengan pengingat crosscheck.
- Perusahaan dan cabang dipilih atau dibuat inline.
- Server menolak pendaftaran ganda untuk NIK yang sama yang masih aktif di antrean (menutup temuan refactor).
- Master Peserta bisa ditambah langsung tanpa pendaftaran. Dokumen tetap hanya diunggah lewat pendaftaran.
- Anggi menyatakan data lengkap, status berubah ke SIAP dan masuk antrean.

### FR-DOKUMEN (Drive)
- Jenis: KTP, ijazah, pas foto, surat kerja, pakta integritas (dan SERTIFIKAT untuk hasil). Tipe png, jpg, jpeg, pdf, maksimal 3 MB per file.
- Validasi dilakukan di browser (pesan cepat) dan diulang di server (wajib).
- Satu folder Drive per peserta dengan nama unik berbasis UUID, bukan NIK atau nama. Folder diberi catatan agar tidak diedit manual.
- Database hanya menyimpan referensi (id file Drive, checksum, nama file, mime, ukuran, status), tidak menyimpan isi file.
- Mengganti dokumen: file baru berstatus pending, file lama tetap ada sampai pengguna menekan konfirmasi, lalu file lama dipindah ke folder arsip.
- Pratinjau: gambar di lightbox modal, PDF di tab baru. Karena file privat, pratinjau lewat route server yang memeriksa sesi lalu mengalirkan file dari Drive.
- Upload menampilkan progress per file, bisa dibatalkan dan diulang per file. Tombol simpan nonaktif selama ada upload berjalan.

### FR-ANTREAN (`/antrean`)
- Menampilkan pendaftaran berstatus SIAP. Aurel dapat melihat, mengedit, mengunduh ZIP per peserta, atau mengembalikan dengan catatan (status DIKEMBALIKAN, Anggi memperbaiki lalu SIAP lagi).

### FR-PERMOHONAN (`/permohonan`)
- Dibuat oleh Aurel. Field: nomor permohonan (unik, boleh kosong), training dan kelas, jenis kegiatan (PUBLIK atau INHOUSE), tipe (online, offline, blended), lokasi, penyelenggara (default PT Wina Karya Mulia), jenis sertifikasi, catatan.
- Tanggal sesi disimpan satu baris per hari. Tampilan lewat `formatSesi()`.
- Peserta dipilih dari antrean. Pendaftaran yang dipilih berstatus DIPAKAI. Batal atau dikeluarkan dari permohonan mengembalikan ke antrean.
- Status yang disimpan hanya AKTIF, DITUNDA, DIBATALKAN.

### FR-UNDUH (job ZIP dengan progress)
- Dua jenis: ZIP per peserta (nama `NamaPeserta.zip`) dan ZIP per permohonan (nama seperti `Forklift, 2-5 Desember 2026.zip`, sekitar 30 peserta).
- Alur: klik Unduh membuat record job dan langsung merespons. Worker Docker mengambil file dari
  Drive dengan konkurensi terbatas (4–6), retry, dan backoff, lalu menyimpan ZIP sementara di R2
  privat. Worker memperbarui progres di tabel job.
- Progres dihitung dari byte (memakai ukuran file dari metadata Drive), bukan jumlah file. Tahap yang ditampilkan: Menyiapkan, Mengambil dari Drive (n/m), Membuat ZIP, Siap.
- Frontend polling sekitar tiap 1 detik saat ada job aktif. Setelah Siap, server memeriksa izin
  dan menerbitkan tautan R2 berumur singkat untuk download native browser.
- Pengguna dapat membatalkan job. Menutup modal atau pindah halaman tidak menghentikan job. Progres tetap terlihat di toast progres.
- ZIP selesai disimpan sementara dan dipakai ulang selama data dan dokumen peserta belum berubah. Kedaluwarsa dan dibersihkan otomatis oleh tugas berkala.
- Job yang menggantung saat server restart ditandai gagal saat boot, dengan pesan jelas dan tombol coba lagi.
- Hanya pengguna yang login yang bisa mengambil hasil unduhan.

### FR-NOTIFIER
- Perluasan `ToastProvider` yang ada, bukan sistem baru. Posisi kanan atas, maksimal 3 terlihat, timer berhenti saat kursor di atasnya, pesan identik tidak ditumpuk.
- Toast hasil biasa: 5 detik. Toast progres: tidak hilang otomatis, memuat bar persentase, tombol Batal, dan berubah menjadi hijau dengan tombol Unduh saat selesai.
- Toast dengan aksi: Lihat di antrean (setelah pendaftaran), Coba lagi (kegagalan Drive atau jaringan), Urungkan (beberapa detik setelah soft delete, memanggil restore).
- Pesan berasal dari kode galat server yang dipetakan ke teks Indonesia spesifik. Contoh: NIK sudah ada di antrean, file melebihi 3 MB, akses Drive perlu diautentikasi ulang, kuota Drive penuh. Hindari pesan generik "Gagal".
- Ikon lonceng di header diganti riwayat singkat tugas latar belakang (ZIP siap atau gagal) agar hasil tidak hilang bila toast terlewat. Data dummy bawaan template dihapus.

### FR-HASIL dan FR-RIWAYAT
- Hasil peserta: LULUS, GAGAL, REMEDIAL, IKUT_BATCH_SELANJUTNYA, TAKEOUT, CANCEL. Kosong bila belum ada hasil, tidak disimpulkan dari data kosong.
- Nomor registrasi, nomor sertifikat, masa berlaku, nomor SKP (hanya jenis sertifikasi KEMNAKER), dan tanggal terima sertifikat semuanya opsional dan boleh terisi tidak serempak.
- Scan sertifikat diunggah ke Drive dengan jenis SERTIFIKAT.
- `/master/riwayat-kegiatan` menampilkan hasil dan sertifikat peserta pada permohonan selesai.
  Permohonan dibatalkan ditampilkan sebagai ringkasan.

### FR-SINKRON-DRIVE
- Cek per peserta mendeteksi file hilang atau tidak dapat diakses, nama berbeda, dan checksum berbeda.
- Aksi perbaikan mengembalikan nama UUID jika checksum masih cocok. Untuk file hilang atau isi yang
  berubah, operator mengunggah pengganti melalui alur dokumen yang berlaku.

### FR-DASHBOARD
- Halaman `/` menampilkan tiga angka dari database: jumlah antrean, permohonan sedang berjalan,
  dan permohonan mendatang.

### FR-SOFTDELETE
- Hapus mengisi `deletedAt`. Semua query baca memakai `deletedAt: null`.
- Hapus diblokir selama ada turunan aktif, dengan pesan jelas. Cek turunan dan penghapusan dalam satu transaksi.
- Master Peserta boleh dihapus lunak saat masih punya turunan aktif. Peserta disembunyikan dari
  antrean dan daftar kerja sampai dipulihkan. Riwayat dan dokumen tetap terikat pada ID lama.
  Peserta baru dengan nama sama dan NIK berbeda memiliki identitas dan riwayat sendiri.
- Menambah data di bawah parent yang terhapus ditolak di server.

## 8. Perubahan skema yang diusulkan [PERSETUJUAN]

Dasarnya skema baru yang sudah ada di `schema.prisma` (Training, Kelas, Perusahaan, Cabang, Peserta, Dokumen, Pelaksanaan, SesiPelaksanaan, PesertaPelaksanaan). Usulan tambahan (belum diterapkan di patch dokumen ini):

- **Migrasi baseline baru** menggantikan migrasi lama, karena data dimulai dari nol. Termasuk RLS aktif di semua tabel `public` tanpa policy.
- **Dokumen:** ganti semantik `path` bucket menjadi referensi Drive: `driveFileId`, checksum MD5, status (AKTIF, PENDING, ARSIP), dan `archivedAt`. Field `pending` dan `menggantikanId` yang sudah ada dipertahankan.
- **Peserta:** tambah `driveFolderId`.
- **TugasUnduh (tabel job baru):** id, tipe (peserta atau permohonan), id target, status (ANTRE, BERJALAN, SELESAI, GAGAL, DIBATALKAN), total file dan selesai, total byte dan byte selesai, tahap, pesan galat, path hasil ZIP, kedaluwarsa, dibuat oleh, waktu dibuat.
- **Partial unique index** antrean lewat SQL migration (Prisma tidak mendukungnya): satu pendaftaran antrean aktif per peserta.
- Tidak ada perubahan lain tanpa diff dan persetujuan.

## 9. Kebutuhan non-fungsional

- **Keamanan:** folder Drive privat. Kunci publik Supabase ada di browser, jadi RLS aktif dan tidak ada policy anon. Service role key dan kredensial Google hanya di server. Link unduhan hanya untuk sesi login. Pengecekan izin dalam satu fungsi.
- **Integritas:** FK `onDelete: Restrict`, unique constraint di skema, operasi multi-tabel dalam transaksi.
- **Keandalan:** retry dengan backoff pada Drive API, upload resumable untuk file besar, job aman terhadap restart server.
- **Performa:** respons awal unduhan kurang dari 1 detik, paginasi di server, index di kolom FK, hindari N+1.
- **Kapasitas:** worker memiliki ruang sementara yang cukup untuk ZIP yang sedang dibentuk.
  ZIP di R2 kedaluwarsa dan dibersihkan berkala.
- **Lokalisasi:** UI berbahasa Indonesia, zona waktu WIB, tanggal bertipe tanggal.
- **Maintainability:** batas ukuran `AGENTS.md` (file 100 baris, batas keras 120, satu fungsi paling banyak 90 baris), Prettier print-width 100, tanpa svg inline baru.
- **Operasional:** perubahan skema lewat `prisma migrate`, tidak lewat `db push` di database bersama.

## 10. Fase

Urutan mengikuti ketergantungan. Satu fase selesai penuh sebelum fase berikutnya. Setiap fase dikerjakan per halaman (daftar, tambah atau ubah, hapus atau restore, detail).

### B0 — Fondasi dokumen dan skema
- Agent: perbarui `AGENTS.md` (aturan penyimpanan Drive, aturan toast progres, pencabutan larangan backend), ganti `PRD.md` dengan dokumen ini, dan perbarui `README.md` serta `.env.example`. Siapkan diff skema dan migrasi baseline.
- Manual: M1, M2, M3.
- Selesai bila: dokumen sinkron, skema disetujui, migrasi baseline berjalan di database development.

### B1 — Auth dan lapisan data
- Agent: login Supabase, guard route, `lib/prisma.ts`, fungsi izin tunggal, helper soft delete dan restore, pemetaan kode galat server ke pesan Indonesia, perluasan `ToastProvider` (toast progres dan aksi).
- Manual: M4.
- Selesai bila: login Anggi dan Aurel berhasil dan halaman daftar membaca data dari database.

### B2 — Master Pelatihan dan Kelas
- Agent: CRUD Training dan Kelas dengan guard hapus dan restore. Skrip penukar token Google dan panduan langkah setup Drive.
- Manual: M5, M6 (dimulai di fase ini karena menunggu verifikasi dan pembelian paket).
- Selesai bila: halaman Pelatihan memakai database dan koneksi ke Drive terbukti lewat skrip uji.

### B3 — Pendaftaran, peserta, dan dokumen di Drive
- Agent: form pendaftaran, cek NIK saat blur, perusahaan inline, upload ke Drive dengan progress per file, pratinjau via route server, konfirmasi pengganti dokumen, folder arsip.
- Manual: M7, M8.
- Selesai bila: pendaftaran lengkap dengan 5 dokumen tersimpan di Drive dan bisa dipratinjau.

### B4 — Antrean dan permohonan
- Agent: antrean, kembalikan dengan catatan, pembuatan permohonan dan sesi, pilih peserta dari antrean, batal atau keluarkan kembali ke antrean.
- Manual: M9, M10.
- Selesai bila: alur penuh pendaftaran sampai permohonan berjalan di staging.

### B5 — Unduhan ZIP dan notifier progres
- Agent: tabel job, worker pengambilan dari Drive, penyimpanan dan pembersihan ZIP sementara, API polling, toast progres, riwayat tugas di lonceng, cache ZIP.
- Manual: M11.
- Selesai bila: ZIP 30 peserta menampilkan progres bertahap yang wajar dan hasilnya bisa diunduh.

### B6 — Hasil, sertifikat, riwayat, dashboard
- Agent: input hasil dan data sertifikat, upload scan, Riwayat Kegiatan, dan tiga angka dashboard.
- Manual: M12.
- Selesai bila: satu permohonan dapat ditutup sampai riwayatnya tercatat lengkap.

### B7 — Hardening dan go-live
- Agent: pengecekan sinkron Drive, pembersihan arsip sesuai keputusan, penanganan galat tepi, konfigurasi deploy (proses Node, reverse proxy, cron pembersihan).
- Manual: M13 sampai M18.
- Selesai bila: aplikasi berjalan di produksi, backup berjalan, dan Anggi dan Aurel sudah dilatih.

## 11. Pertanyaan terbuka

1. **Diputuskan:** Anggi memakai role Marketing dan Aurel memakai role Administrator.
2. **M8 diputuskan:** KTP dan ijazah disimpan selama 5 tahun sejak masing-masing dokumen diunggah.
   Persetujuan peserta diberikan melalui formulir pakta integritas fisik.
3. **B7 diputuskan:** arsip penggantian dihapus permanen setelah 30 hari di arsip. Untuk peserta
   yang dihapus lunak, pembersihan baru berlaku setelah 30 hari sejak penghapusan peserta dan
   hanya bila tidak ada pendaftaran aktif atau riwayat keterkaitan kegiatan yang tercatat.
   Pembersihan mencakup arsip dan dokumen di folder peserta yang masih sesuai referensi Drive.
4. Spesifikasi VPS (CPU, RAM, ukuran disk) dan kapan staging tersedia.
5. Paket penyimpanan Google yang dipakai dan siapa pemilik akun Google bersama itu.
6. Nasib fase pembersihan akhir S5 (M18).
