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
| B0 | Fondasi dokumen dan skema | Sedang dikerjakan |
| B1 | Auth dan lapisan data (termasuk toast progres) | Belum |
| B2 | Master Pelatihan dan Kelas, setup Drive | Belum |
| B3 | Pendaftaran, peserta, dokumen di Drive | Belum |
| B4 | Antrean dan permohonan | Belum |
| B5 | Unduhan ZIP dan notifier progres | Belum |
| B6 | Hasil, sertifikat, riwayat, dashboard | Belum |
| B7 | Hardening dan go-live | Belum |

## Checklist tugas manual (hanya pemilik)

**B0**
- [ ] M1. Setujui PRD v0.2 dan jawab pertanyaan terbuka bertanda wajib (PRD bagian 11)
- [ ] M2. Setujui diff skema dan migrasi baseline baru (termasuk izin reset database development)
- [ ] M3. Buat project Supabase development, nonaktifkan signup publik, isi `.env` lokal sendiri

**B1**
- [ ] M4. Buat akun login Anggi dan Aurel di Supabase Auth, uji login

**B2**
- [ ] M5. Setup Google Drive (Cloud project, Drive API, consent screen production, OAuth client, refresh token)
- [ ] M6. Pastikan kapasitas akun Google, buat folder induk dan arsip, catat ID di `.env`

**B3**
- [ ] M7. Uji upload dengan file nyata (mendekati 3 MB, file ditolak, koneksi putus)
- [ ] M8. Bicarakan kebijakan data pribadi (KTP, ijazah) dengan Rojo Safety, catat hasilnya

**B4**
- [ ] M9. UAT 1 oleh Anggi dan Aurel (pendaftaran sampai permohonan)
- [ ] M10. Siapkan VPS staging (spesifikasi, disk, Node.js, reverse proxy, SSL, firewall)

**B5**
- [ ] M11. Uji ZIP sekitar 30 peserta nyata (waktu, akurasi progres, tutup tab, dua unduhan bersamaan)

**B6**
- [ ] M12. UAT 2 dengan sertifikat asli (hasil, nomor, masa berlaku, scan, Riwayat Kegiatan)

**B7**
- [ ] M13. DNS, SSL, firewall, `.env` produksi di VPS
- [ ] M14. Penyedia email produksi (SMTP) untuk Supabase Auth
- [ ] M15. Kebijakan backup database dan pengelolaan folder Drive
- [ ] M16. Uji klik langsung: paging lebih dari 12 baris, durasi toast, pembukaan PDF
- [ ] M17. Go-live dan pelatihan Anggi dan Aurel
- [ ] M18. Putuskan nasib fase pembersihan akhir (S5)

## Keputusan terbuka (salinan ringkas dari PRD bagian 11)

- [ ] Akun Marketing dan atasan, pembedaan role (wajib sebelum B0 selesai)
- [ ] Kebijakan data pribadi: lama simpan dan persetujuan peserta (wajib sebelum B3)
- [ ] Penghapusan permanen otomatis 30 hari di arsip dipakai atau tidak
- [ ] Spesifikasi VPS dan jadwal staging
- [ ] Paket penyimpanan Google dan pemilik akun bersama
- [ ] Isi pasti dashboard (diputuskan di B6)

## Log

### 2026-12-01 — B0: dokumen disiapkan
- Ditambahkan: `PRD.md` v0.2, pembaruan `AGENTS.md` (Drive, toast progres, bagian Backend), `README.md`,
  `.env.example`, dan berkas ini.
- Belum dilakukan: diff skema dan migrasi baseline (menunggu M1 dan M2), tidak ada perubahan kode.
