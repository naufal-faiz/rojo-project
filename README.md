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
