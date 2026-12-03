# Rojo Safety Admin

Aplikasi admin internal Rojo Safety untuk mendata peserta pelatihan K3 dan menyiapkan berkas permohonan.
Alurnya: pendaftaran peserta (data dan 5 dokumen), antrean, permohonan, lalu hasil dan sertifikat.
Tidak terintegrasi dengan temanK3 dan tidak mengelola invoice atau resi.

## Stack

Next.js (App Router), TypeScript, Tailwind v4 (template TailAdmin), Prisma, Supabase (Postgres dan Auth),
dan Google Drive untuk media. Bahasa UI: Indonesia.

## Dokumen proyek

- `PRD.md`: APA yang dibangun (kebutuhan, fase, dan peta tugas manual).
- `AGENTS.md`: BAGAIMANA mengerjakannya (aturan kode, UI, file, dan keamanan).
- `BACKEND_PROGRESS.md`: status fase B0 sampai B7 dan checklist tugas manual.
- `prisma/schema.prisma`: kontrak data. Jangan diubah tanpa persetujuan.
- `REFACTOR_PLAN.md` dan `REFACTOR_PROGRESS.md`: riwayat refactor frontend (selesai).

## Menjalankan di lokal

1. `npm install` (menjalankan `prisma generate` otomatis).
2. Salin `.env.example` menjadi `.env`, lalu isi nilainya sendiri. Jangan commit `.env`.
3. `npm run dev`, buka http://localhost:3000.

Catatan: sampai fase B1 selesai, data masih berasal dari `src/lib/mock` (data demo).

## Skrip

- `npm run lint`: ESLint.
- `npx tsc --noEmit`: pemeriksaan tipe.
- `npm run build`: build produksi.
- `npm run check:size`: gerbang ukuran file (maksimal 120 baris, 120 karakter per baris).
- `npm run db:migrate`: migrasi database (development). Jangan memakai `db:push` di database bersama.

## Gerbang sebelum commit

`npm run lint`, `npx tsc --noEmit`, `npm run build`, dan `npm run check:size` harus bersih.

## Worker ZIP

1. Buat bucket R2 privat khusus staging. Biarkan akses publik nonaktif. Tambahkan aturan
   lifecycle pada prefiks `zip/` untuk menghapus objek setelah dua hari sebagai cadangan.
2. Buat dua kredensial R2 yang dibatasi ke bucket tersebut. Gunakan **Object Read Only** di
   Vercel Preview dan **Object Read & Write** di Railway. Nama variabel ada di `.env.example`.
3. Hubungkan repositori dan branch staging ke service Railway Free atau Trial. Gunakan
   `RAILWAY_DOCKERFILE_PATH=Dockerfile.worker`. Tambahkan variabel R2, `DATABASE_URL` Supabase
   staging dan tiga kredensial OAuth Drive staging. Deploy dan cari log `Worker ZIP aktif.`.
   Worker berjalan di latar belakang tanpa domain publik.
4. Tambahkan variabel R2 ke environment Preview di Vercel dan deploy ulang branch yang sama.
   Gunakan data sintetis untuk menguji aksi **Unduh** di Antrean dan Permohonan.

Untuk menjalankan worker yang sama di VPS klien, gunakan environment produksi di file privat
`worker.env` di luar repositori. Siapkan direktori sementara dengan ruang untuk dokumen dan ZIP.

```sh
docker build -f Dockerfile.worker -t rojo-worker .
docker run -d --name rojo-worker --restart unless-stopped --env-file /path/worker.env rojo-worker
```

## Foto profil dan konfirmasi email

### Role akun

Sebelum deploy pembagian role, ambil UUID kedua akun dari **Supabase → Authentication → Users**
di project staging. Verifikasi UUID lewat alamat email pada dashboard, lalu jalankan dari checkout
dengan konfigurasi Supabase staging di `.env`:

```powershell
node --env-file=.env scripts/atur-role.mjs UUID_ANGGI marketing
node --env-file=.env scripts/atur-role.mjs UUID_AUREL administrator
```

Minta kedua pengguna masuk kembali setelah deployment. Akun tanpa role aplikasi ditolak.
Penetapan role memakai `app_metadata.rojo_role` yang dikelola server.

### Profil dan konfirmasi

1. Di **Supabase → Storage**, buat bucket **foto-profil** dengan akses publik nonaktif.
   Atur batas file 768 KB dan izinkan `image/jpeg` serta `image/png`.
   Isi `SUPABASE_SERVICE_ROLE_KEY` di environment server yang memakai project ini.
   Aplikasi memilih objek berdasarkan ID akun dari sesi dan menyajikan foto melalui route privat.
2. Setelah Custom SMTP siap, atur **Authentication → URL Configuration → Site URL** sesuai domain
   environment. Di **Authentication → Emails → Confirm signup**, arahkan tautan ke halaman aplikasi:

   ```html
   <a href="{{ .SiteURL }}/auth/konfirmasi?token_hash={{ .TokenHash }}&amp;type=email">
     Konfirmasi email
   </a>
   ```

3. Uji dengan email yang diotorisasi di staging. Membuka tautan menampilkan tombol konfirmasi.
   Token diverifikasi saat tombol ditekan. Setelah berhasil, **Pengaturan akun** menampilkan status
   verifikasi dari Supabase. Signup publik tetap mengikuti pengaturan Supabase yang sudah berlaku.
   Template undangan dan pemulihan kata sandi memakai alur masing-masing.

Untuk perubahan alamat email di halaman **Pengaturan akun**, aktifkan **Secure email change**
di penyedia Email Supabase. Gunakan tautan yang sama pada template **Change email address**
dengan parameter `type=email_change`. Setelah Custom SMTP perusahaan siap, uji kedua konfirmasi
di staging dengan `AUTH_EMAIL_CHANGE_ENABLED=true`. Terapkan variabel itu di produksi setelah
uji staging lulus, lalu deploy ulang.

## Produksi di VPS (M13)

Stack memakai Docker Compose dengan Next.js, worker ZIP, dan Caddy sebagai reverse proxy HTTPS.
Siapkan tiga file berizin `0600` di `/etc/rojo/`. Isi nilai langsung di VPS.

| File | Isi |
| --- | --- |
| `deploy.env` | `ROJO_HOST` (domain tanpa skema), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| `web.env` | `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` untuk foto profil, tiga variabel OAuth Drive, ID folder induk dan arsip Drive, serta empat variabel R2 dengan izin baca |
| `worker.env` | `DATABASE_URL`, tiga variabel OAuth Drive, `GOOGLE_DRIVE_ARCHIVE_FOLDER_ID`, serta empat variabel R2 dengan izin baca dan tulis. Opsi TTL dan konkurensi ada di `.env.example` |

Gunakan Supabase, Google Drive, dan R2 produksi. Ikuti daftar variabel di `.env.example`.
Worker memerlukan ruang sementara untuk file sumber dan ZIP. Worker membersihkan ZIP kedaluwarsa
secara berkala dan aturan lifecycle R2 pada prefiks `zip/` menjadi cadangan.

1. Arahkan DNS domain ke VPS. Buka TCP 80 dan 443 di firewall penyedia. Pertahankan akses SSH
   untuk admin. Compose hanya menerbitkan port reverse proxy.
2. Dari checkout dengan commit yang akan dirilis, jalankan:

   ```sh
   docker compose -f compose.production.yaml --env-file /etc/rojo/deploy.env config --quiet
   docker compose -f compose.production.yaml --env-file /etc/rojo/deploy.env build
   ```

3. Siapkan schema Supabase produksi dengan migrasi tersimpan sebelum menyalakan aplikasi. Gunakan
   file privat sementara dengan `DIRECT_URL` produksi dan jalankan pada image yang baru dibangun:

   ```sh
   docker run --rm --env-file /etc/rojo/migrate.env rojo-web:local \
     node node_modules/prisma/build/index.js migrate deploy
   ```

4. Jalankan stack dan periksa status layanan:

   ```sh
   docker compose -f compose.production.yaml --env-file /etc/rojo/deploy.env up -d
   docker compose -f compose.production.yaml --env-file /etc/rojo/deploy.env ps
   docker compose -f compose.production.yaml --env-file /etc/rojo/deploy.env logs --tail=40 worker proxy
   ```

5. Pastikan HTTPS berhasil dan worker melaporkan `Worker ZIP aktif.`. Masukkan domain produksi
   ke pengaturan URL Supabase Auth. Verifikasi login, unggah, pratinjau, dan unduh dengan data uji.

### Jadwal arsip Drive

Setelah kebijakan backup M15 dan verifikasi folder arsip produksi selesai, pasang tugas harian
di crontab akun yang menjalankan Compose. Ganti `/srv/rojo` dengan lokasi checkout sebenarnya.
Arsip penggantian tetap menunggu 30 hari sejak diarsipkan. Untuk peserta yang dihapus lunak,
pembersihan mencakup arsip dan dokumen di folder peserta setelah 30 hari sejak peserta dihapus,
selama tidak ada pendaftaran aktif atau keterkaitan kegiatan yang tercatat. Arsip yang lebih baru
tetap menunggu sampai umurnya mencapai 30 hari. Setiap file harus berada di folder Drive yang
sesuai dan tidak boleh dipakai referensi aktif lain. Catatan database file ditandai terhapus.
Jika master peserta dipulihkan setelah pembersihan, file yang sudah dihapus harus diunggah ulang.

```cron
15 2 * * * cd /srv/rojo && docker compose -f compose.production.yaml --env-file /etc/rojo/deploy.env run --rm --no-deps -T worker node --import tsx scripts/bersihkan-arsip-drive.mts
```

### Sebelum go-live (M14–M17)

1. **M14.** Konfigurasikan Custom SMTP di Supabase Auth produksi. Uji undangan dan pemulihan
   kata sandi dengan akun uji sebelum mengirim akses ke Anggi dan Aurel.
2. **M15.** Pemilik menentukan jadwal backup Supabase, cakupan backup Drive, dan siapa yang
   boleh memulihkan data. Uji pemulihan di environment terpisah sebelum mengaktifkan cron arsip.
3. **M16.** Dari browser lain, uji daftar dengan lebih dari 12 baris, durasi toast, dan PDF di tab
   baru. Gunakan dokumen sintetis untuk memeriksa cek dan pemulihan nama di Drive.
4. **M17.** Klien menyiapkan Google Cloud project di organisasi Workspace, mengaktifkan Drive
   API, memilih Audience **Internal**, dan membuat OAuth client **Desktop app**. Jalankan
   `node scripts/setup-drive.mjs auth`, `folders`, lalu `check` dari checkout terpisah dengan
   `.env` privat dan scope `drive.file`. Masukkan hasilnya ke file environment VPS yang sesuai.
   Verifikasi folder privat dan alur unggah, pratinjau, serta ZIP dengan data sintetis sebelum
   membuka akses produksi. Jadwalkan pelatihan Anggi dan Aurel setelah uji lulus.

Catat hasil setiap tahap di `BACKEND_PROGRESS.md`.
