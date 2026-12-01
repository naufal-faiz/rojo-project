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
