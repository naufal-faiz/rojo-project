# Progres Refactor v2

## Fase 0 — Baseline (2026-10-14)

Status awal: tertahan oleh gerbang lint merah bawaan. Pengguna telah mengizinkan
perbaikan prasyarat pada 2026-10-14. Hasil perbaikan dicatat di bagian akhir.
Baseline fungsional dilanjutkan pada 2026-10-14; hasil dan batas cakupan ada di bawah.

- Sumber: branch `v2`, commit `98fa308` (Revisi kebutuhan form).
- Branch kerja: `refactor/v2-structure`, dibuat dari `v2`.
- Tag pembanding: `pre-refactor`, menunjuk commit sumber.
- Dokumen pengguna `REFACTOR_PLAN.md` dan `AGENT_REFACTOR_RULES.md` masih untracked
  ketika baseline diambil, sehingga tidak termasuk isi tag.
- Dibaca sebelum pekerjaan: kedua dokumen di atas, `AGENTS.md`, dan `prisma/schema.prisma`.
- Sebelum/sesudah: belum ada file kode yang dipecah; pengukuran ukuran hasil belum berlaku.

### Gerbang awal

| Pemeriksaan | Hasil |
|---|---|
| `npm run lint` | Gagal: 3 error dan 4 warning bawaan |
| `npx tsc --noEmit` | Lulus (exit 0) |
| `npm run build` | Belum terverifikasi: tidak selesai setelah beberapa menit; percobaan dihentikan |
| `sh scripts/check-size.sh` | Belum tersedia; dijadwalkan pada fase 7 |

Error lint seluruhnya pada `src/components/main/Sidebar/SidebarNavItem.tsx`:
- Baris 9: aturan `react-compiler/react-compiler` tidak ditemukan.
- Baris 35: `react-hooks/preserve-manual-memoization`, dependensi ref tidak cocok.
- Baris 37: `react-hooks/immutability`, mutasi ref yang diterima melalui props.

Warning: impor Link tidak dipakai pada UserDropdown, impor Application pada navigationData,
serta directive eslint-disable tidak terpakai pada SidebarNavItem dan useSidebarSubmenu.
Temuan dicatat, belum diperbaiki dan tidak dicampur dengan refactor.

Build berhenti mengeluarkan output pada `Creating an optimized production build ...`.
Output awal juga memuat peringatan konvensi middleware deprecated. Tidak ada error akhir
yang membuktikan penyebab build tertahan; perlu diulang sebelum baseline dinyatakan lulus.

### Analisis keterjangkauan

Analisis AST TypeScript atas import/export dan pemanggilan literal import()/require(),
dengan resolusi modul dari tsconfig (termasuk alias dan index).
Akar adalah page/layout App Router dan middleware. Pemeriksaan entry framework lain
(route/error/loading/template/not-found/metadata/instrumentation/proxy serta ambient d.ts)
tidak menemukan akar tambahan.

- Total: 142 file TS/TSX di src.
- Terjangkau: 64.
- Kandidat tidak terjangkau: 78.
- Impor relatif tidak terselesaikan: 40, semuanya dari demo form tidak terjangkau.
- Import dinamis nonliteral ditemukan: 0.
- Tidak ada file yang dihapus. Keterjangkauan saja bukan izin penghapusan.
- Supabase tetap dilindungi; Prisma dan lapisan data tidak otomatis dihapus.
  StatusBadge/StatusTemanK3 mengikuti keputusan fase terkait.
- Analisis wajib diulang sebelum setiap kelompok penghapusan.

Akar analisis:
- `src/app/(dashboard)/antrean/page.tsx`
- `src/app/(dashboard)/layout.tsx`
- `src/app/(dashboard)/master/peserta/page.tsx`
- `src/app/(dashboard)/master/riwayat-kegiatan/page.tsx`
- `src/app/(dashboard)/master/training/page.tsx`
- `src/app/(dashboard)/page.tsx`
- `src/app/(dashboard)/pendaftaran/page.tsx`
- `src/app/(dashboard)/permohonan/page.tsx`
- `src/app/auth/layout.tsx`
- `src/app/auth/signin/page.tsx`
- `src/app/layout.tsx`
- `src/middleware.ts`

Daftar kandidat di bawah memakai **baris sumber nonkosong**, termasuk komentar,
bukan ukuran sesudah Prettier dan bukan validasi batas ukuran refactor.

| Kandidat | Baris nonkosong |
|---|---:|
| `src/components/form/CheckboxComponents.tsx` | 36 |
| `src/components/form/DefaultInputs.tsx` | 117 |
| `src/components/form/DropZone.tsx` | 70 |
| `src/components/form/FileInputExample.tsx` | 21 |
| `src/components/form/Form.tsx` | 20 |
| `src/components/form/InputGroup.tsx` | 55 |
| `src/components/form/InputStates.tsx` | 65 |
| `src/components/form/MultiSelect.tsx` | 154 |
| `src/components/form/RadioButtons.tsx` | 41 |
| `src/components/form/SelectInputs.tsx` | 56 |
| `src/components/form/TextAreaInput.tsx` | 40 |
| `src/components/form/ToggleSwitch.tsx` | 41 |
| `src/components/form/date-picker.tsx` | 54 |
| `src/components/form/form-elements/CheckboxComponents.tsx` | 36 |
| `src/components/form/form-elements/DefaultInputs.tsx` | 117 |
| `src/components/form/form-elements/DropZone.tsx` | 70 |
| `src/components/form/form-elements/FileInputExample.tsx` | 21 |
| `src/components/form/form-elements/InputGroup.tsx` | 55 |
| `src/components/form/form-elements/InputStates.tsx` | 65 |
| `src/components/form/form-elements/RadioButtons.tsx` | 41 |
| `src/components/form/form-elements/SelectInputs.tsx` | 56 |
| `src/components/form/form-elements/TextAreaInput.tsx` | 40 |
| `src/components/form/form-elements/ToggleSwitch.tsx` | 41 |
| `src/components/form/group-input/PhoneInput.tsx` | 131 |
| `src/components/form/input/FileInput.tsx` | 15 |
| `src/components/form/input/Radio.tsx` | 62 |
| `src/components/form/input/RadioSm.tsx` | 56 |
| `src/components/form/input/TextArea.tsx` | 57 |
| `src/components/form/switch/Switch.tsx` | 67 |
| `src/components/main/Modal/AlertModal.tsx` | 215 |
| `src/components/main/Modal/DefaultModal.tsx` | 50 |
| `src/components/main/Modal/FormInModal.tsx` | 64 |
| `src/components/main/Modal/FullScreenModal.tsx` | 64 |
| `src/components/main/Modal/ModalBasedAlerts.tsx` | 268 |
| `src/components/main/Modal/VerticallyCenteredModal.tsx` | 44 |
| `src/components/main/common/AlertDialog.tsx` | 80 |
| `src/components/main/common/ComponentCard.tsx` | 36 |
| `src/components/main/common/StatusBadge.tsx` | 47 |
| `src/components/main/permohonan/PelaksanaanFormModal.tsx` | 267 |
| `src/components/main/permohonan/PelaksanaanList.tsx` | 357 |
| `src/components/main/permohonan/SesiManager.tsx` | 123 |
| `src/components/main/permohonan/StatusTemanK3Cell.tsx` | 72 |
| `src/components/main/permohonan/statusTemanK3.ts` | 21 |
| `src/components/main/perusahaan/CabangManager.tsx` | 297 |
| `src/components/main/perusahaan/DeletedPerusahaanList.tsx` | 128 |
| `src/components/main/perusahaan/PerusahaanFormModal.tsx` | 119 |
| `src/components/main/perusahaan/PerusahaanList.tsx` | 249 |
| `src/components/main/perusahaan/PicManager.tsx` | 277 |
| `src/components/main/perusahaan/PicSelectionModal.tsx` | 180 |
| `src/components/main/peserta/PesertaFormModal.tsx` | 160 |
| `src/components/main/peserta/PesertaList.tsx` | 314 |
| `src/components/main/tables/BasicTableOne.tsx` | 221 |
| `src/components/main/training/DeletedTrainingList.tsx` | 181 |
| `src/components/main/training/TingkatanManager.tsx` | 204 |
| `src/components/main/training/TrainingFormModal.tsx` | 98 |
| `src/components/main/training/TrainingList.tsx` | 222 |
| `src/components/ui/Alert.tsx` | 137 |
| `src/components/ui/avatar/Avatar.tsx` | 58 |
| `src/components/ui/avatar/AvatarText.tsx` | 41 |
| `src/components/ui/dropdown/Dropdown.tsx` | 41 |
| `src/components/ui/dropdown/DropdownItem.tsx` | 41 |
| `src/components/ui/images/ResponsiveImage.tsx` | 17 |
| `src/components/ui/images/ThreeColumnImageGrid.tsx` | 35 |
| `src/components/ui/images/TwoColumnImageGrid.tsx` | 26 |
| `src/hooks/useModal.ts` | 9 |
| `src/lib/data/action/exampleAction.ts` | 78 |
| `src/lib/data/action/pelaksanaanAction.ts` | 206 |
| `src/lib/data/action/perusahaanAction.ts` | 352 |
| `src/lib/data/action/pesertaAction.ts` | 93 |
| `src/lib/data/action/trainingAction.ts` | 159 |
| `src/lib/data/get/exampleGet.ts` | 96 |
| `src/lib/data/get/getPelaksanaan.ts` | 124 |
| `src/lib/data/get/getPerusahaan.ts` | 175 |
| `src/lib/data/get/getPeserta.ts` | 113 |
| `src/lib/data/get/getTraining.ts` | 120 |
| `src/lib/prisma.ts` | 11 |
| `src/lib/supabase/client.ts` | 6 |
| `src/lib/supabase/uploadImage.ts` | 26 |

### Checklist manual pembanding awal

Checklist menyeluruh belum dijalankan. Uji regresi khusus perbaikan sidebar dicatat di bagian
akhir. Hasil pengujian sesi sebelumnya tidak dianggap sebagai pengujian baseline baru.

- [ ] Dashboard: jumlah ringkasan.
- [ ] Pendaftaran: cari, paging, tambah baru/dari master, edit, hapus dengan konfirmasi.
- [ ] Pendaftaran: upload/ganti dokumen, lengkap, toast kanan atas selama 5 detik.
- [ ] Antrean: SIAP/DIKEMBALIKAN, kembalikan dengan catatan, alur menuju permohonan.
- [ ] Permohonan: sesi satuan/rentang/lewati akhir pekan, pilih antrean, keluarkan peserta.
- [ ] Permohonan: ganti dokumen, batalkan, format tanggal sesi.
- [ ] Master peserta: cari, tambah, detail, edit, hapus.
- [ ] Pelatihan: tambah pelatihan/kelas inline, edit, cegah hapus ketika digunakan.
- [ ] Riwayat kegiatan: detail, upload sertifikat, gambar lightbox, PDF tab baru.
- [ ] Dark mode, sidebar, header, user dropdown.
- [ ] Tidak ada error browser baru.

### Asumsi dan tindak lanjut

- Nama aturan aktual di disk adalah AGENT_REFACTOR_RULES.md; rujukan AGENTS_REFACTOR_RULES.md
  di isi dokumen diperlakukan sebagai rujukan ke file tersebut.
- D1–D4 belum diterapkan; dibahas saat fase yang relevan, tanpa menambah dependency sekarang.
- Tidak mengubah schema, UI, perilaku, atau menghubungkan preview ke database.
- Aturan 10.4 mengharuskan bertanya jika gerbang sudah merah sebelum perubahan.
  Pengguna menyetujui perbaikan yang diperlukan pada 2026-10-14.
  Selesaikan checklist manual fase 0 sebelum memulai fase penghapusan/pemecahan.
- Deviasi disetujui 2026-10-15 (fase 1c): `StatusTemanK3Cell.tsx` dan `statusTemanK3.ts`
  (kode mati, hanya melayani `pelaksanaanAction`) ikut diarsipkan ke `docs/legacy-data-layer/`,
  padahal `REFACTOR_PLAN.md` fase 4 menyebutnya "tetap". Diambil agar seluruh lapisan data lama
  keluar dari `src` tanpa meninggalkan impor yang rusak. Bila fase 4 masih memerlukannya,
  ambil kembali dari `docs/legacy-data-layer/` atau tag `pre-refactor`.

## Perbaikan prasyarat — Sidebar (2026-10-14)

- Otorisasi: pengguna meminta semua perbaikan yang diperlukan setelah laporan lint bawaan.
- Ini commit perbaikan terpisah, bukan pemecahan komponen fase 6.
- Registrasi elemen submenu sekarang dilakukan callback stabil di useSidebarSubmenu,
  tempat ref dibuat. SidebarNavItem tidak lagi memutasi ref yang diterima melalui props.
- Callback menerima null saat elemen dilepas sehingga tidak menyimpan referensi DOM lama.
- SidebarNavList dan AppSidebar meneruskan callback tersebut.
- Menghapus aturan react-compiler yang tidak tersedia, dua directive disable tidak terpakai,
  dan impor Link/Application tidak terpakai. Tidak menonaktifkan pemeriksaan ESLint.
- Enam file diformat dengan Prettier 3 sekali pakai, printWidth 100; dependency tidak ditambah.
- Ukuran/kelas panjang dan SVG template bawaan tetap ditangani fase 6; tidak memecah template
  atau memperluas commit perbaikan ini menjadi refactor.
- Build awal yang tertahan di sandbox berhasil diulang di luar sandbox. Konfigurasi build
  tidak perlu diubah. Peringatan middleware deprecated masih ada, bukan error build.
- Gerbang final setelah formatting: lint lulus tanpa warning, tsc lulus, build lulus
  (11 halaman statis), git diff --check lulus. check:size belum tersedia (fase 7).
- Uji browser production preview: dashboard menampilkan 2 belum lengkap, 2 siap,
  1 dikembalikan, 0 berjalan; navigasi submenu menuju Pendaftaran berhasil.
- Submenu buka/tutup terukur 136px/0px; sidebar ciut/buka kembali berhasil;
  dropdown pengguna terbuka dengan menu yang sama. Log browser error/warning kosong.
- Checklist fitur lain, termasuk upload, belum diuji ulang pada pekerjaan perbaikan ini.

## Lanjutan baseline — 2026-10-14

- Otorisasi pengguna: selesaikan kebutuhan awal lalu lanjut refactor utama.
- Dashboard: 2 belum lengkap, 2 siap, 1 dikembalikan, 0 berjalan.
- Pelatihan: tambah Uji Baseline + Kelas Uji, edit nama, cari, hapus via konfirmasi lulus.
  Hapus Forklift terpakai ditolak dengan alert.
- Master peserta: tambah data sintetis, kalender tahun 1990, simpan dengan perusahaan kosong,
  cari, detail, edit nama, hapus via konfirmasi lulus.
- Pendaftaran: pencarian Budi, tambah peserta baru, tambah dari master, pakta tidak disalin,
  upload pakta PNG, edit/ganti KTP PDF dengan konfirmasi, lengkap ke SIAP, hapus via modal lulus.
- Antrean: tab SIAP/DIKEMBALIKAN, kembalikan Dedi dengan catatan, catatan muncul pada tab
  Dikembalikan; tombol Buat permohonan membuka form.
- Permohonan: cari Forklift, pilih kelas, rentang 2–5 Oktober 2026 dengan lewati akhir pekan
  menghasilkan 2 dan 5 Oktober; sesi satuan 20 Oktober dan penyimpanan UJI-BASELINE lulus.
- Kelola: Budi dipilih dari antrean, jumlah peserta bertambah; keluarkan lewat konfirmasi
  mengembalikannya ke antrean. Pembatalan mengubah status ke Dibatalkan.
- Riwayat: detail Damkar, upload sertifikat Lia, lightbox gambar Hendra, ganti sertifikat
  PDF dengan konfirmasi lulus. Format sesi seed tetap 2-5 Desember 2026.
- Tema gelap/terang dan regresi sidebar/header/dropdown lulus. Log error/warning browser kosong.
- Batas verifikasi: navigasi PDF blob diblokir kebijakan browser otomatis; tidak dicoba
  lewat jalan lain. Paging >12 data dan durasi toast secara stopwatch belum diverifikasi.
  Uji di atas tidak boleh disebut checklist lengkap tanpa batasan ini.
- Data uji hanya di memori preview dan hilang saat reload; tidak ada koneksi database.
- Temuan bawaan (tidak diperbaiki): dua pendaftaran NIK yang sama dapat dibuat dari master.
- D1 mengikuti rekomendasi dokumen dan arahan lanjut pengguna: arsipkan lalu hapus 1b.
  Kelompok pertama dibatasi file tidak terjangkau; kode halaman aktif dipertahankan identik
  dan dibandingkan hash untuk menutup risiko perubahan perilaku pada pembersihan ini.

## Fase 1b — Modul lama

- Tag arsip: archive/pre-cleanup pada f1fa716.
- Analisis ulang AST TypeScript: 142 file, 64 terjangkau, 78 kandidat tidak terjangkau.
- Hapus 16 file modul lama berikut; tidak ada file baru/pemecahan, tidak mengubah UI aktif.
- `src/components/main/common/AlertDialog.tsx`
- `src/components/main/permohonan/PelaksanaanFormModal.tsx`
- `src/components/main/permohonan/PelaksanaanList.tsx`
- `src/components/main/permohonan/SesiManager.tsx`
- `src/components/main/perusahaan/CabangManager.tsx`
- `src/components/main/perusahaan/DeletedPerusahaanList.tsx`
- `src/components/main/perusahaan/PerusahaanFormModal.tsx`
- `src/components/main/perusahaan/PerusahaanList.tsx`
- `src/components/main/perusahaan/PicManager.tsx`
- `src/components/main/perusahaan/PicSelectionModal.tsx`
- `src/components/main/peserta/PesertaFormModal.tsx`
- `src/components/main/peserta/PesertaList.tsx`
- `src/components/main/training/DeletedTrainingList.tsx`
- `src/components/main/training/TingkatanManager.tsx`
- `src/components/main/training/TrainingFormModal.tsx`
- `src/components/main/training/TrainingList.tsx`
- StatusBadge dan StatusTemanK3 tetap disimpan sesuai rencana.
- Prisma, Supabase, authAction, public dan konfigurasi tidak berubah.
- Sebelum: 16 file / 3.504 baris fisik sumber → sesudah: 0 file pada kelompok ini.
  Angka baris adalah diff penghapusan, bukan pengukuran komponen hasil Prettier.
- Gerbang: lint lulus tanpa warning, tsc lulus, build lulus (11 halaman statis),
  git diff --check lulus. check:size belum tersedia sampai fase 7.
- Analisis setelah: 126 file TS/TSX tersisa; 64 terjangkau; 62 kandidat tidak terjangkau.
  Hash SHA-256 seluruh 64 file terjangkau identik dengan sebelum penghapusan.
- Uji setelah build: dashboard 2/2/1/0, pendaftaran 5, antrean 2 siap/1 dikembalikan,
  master peserta 8, pelatihan 3, riwayat Damkar 3 peserta/2 lulus/1 dari 2 scan.
  Modal pendaftaran dan detail riwayat terbuka; tabel permohonan dan format sesi sama.
  Log error/warning browser kosong.
- Tidak ada kode runtime, dependency, konfigurasi, schema, atau aset yang diubah.
- File PDF sementara untuk uji telah dihapus. Reload mengembalikan data seed.
- Berikutnya: kelompok 1a (demo template), kemudian 1c (arsip lapisan data).
  Pembersihan berikutnya harus mengulang analisis keterjangkauan dan gerbang.
- Cakupan tetap satu kelompok per tugas sesuai aturan 1.2; fase 2–7 belum dimulai.

## Fase 1a — Demo template (2026-10-14)

- Arahan lanjut pengguna menerapkan D1 untuk kelompok demo template.
- Sebelum penghapusan: 126 file TS/TSX, 64 terjangkau, 62 kandidat tidak terjangkau.
- Hasil: 48 file demo beserta pembantu template yang hanya dipakai kelompok ini dihapus.
  ComponentCard, useModal, dan ui/dropdown duplikat termasuk pembantu demo; pemeriksaan AST
  memastikan tidak ada pengimpor dari luar 48 file tersebut.
- Tag archive/pre-cleanup tetap dipertahankan; git diff terhadap tag untuk semua target kosong.
- Tidak menghapus konfigurasi, public, schema, authAction, Prisma, Supabase, StatusBadge,
  atau StatusTemanK3. Tidak ada pemecahan/formatting kode aktif pada kelompok penghapusan ini.
- Target yang diperiksa ulang sebelum penghapusan:
- `src/components/form/CheckboxComponents.tsx`
- `src/components/form/DefaultInputs.tsx`
- `src/components/form/DropZone.tsx`
- `src/components/form/FileInputExample.tsx`
- `src/components/form/Form.tsx`
- `src/components/form/InputGroup.tsx`
- `src/components/form/InputStates.tsx`
- `src/components/form/MultiSelect.tsx`
- `src/components/form/RadioButtons.tsx`
- `src/components/form/SelectInputs.tsx`
- `src/components/form/TextAreaInput.tsx`
- `src/components/form/ToggleSwitch.tsx`
- `src/components/form/date-picker.tsx`
- `src/components/form/form-elements/CheckboxComponents.tsx`
- `src/components/form/form-elements/DefaultInputs.tsx`
- `src/components/form/form-elements/DropZone.tsx`
- `src/components/form/form-elements/FileInputExample.tsx`
- `src/components/form/form-elements/InputGroup.tsx`
- `src/components/form/form-elements/InputStates.tsx`
- `src/components/form/form-elements/RadioButtons.tsx`
- `src/components/form/form-elements/SelectInputs.tsx`
- `src/components/form/form-elements/TextAreaInput.tsx`
- `src/components/form/form-elements/ToggleSwitch.tsx`
- `src/components/form/group-input/PhoneInput.tsx`
- `src/components/form/input/FileInput.tsx`
- `src/components/form/input/Radio.tsx`
- `src/components/form/input/RadioSm.tsx`
- `src/components/form/input/TextArea.tsx`
- `src/components/form/switch/Switch.tsx`
- `src/components/main/Modal/AlertModal.tsx`
- `src/components/main/Modal/DefaultModal.tsx`
- `src/components/main/Modal/FormInModal.tsx`
- `src/components/main/Modal/FullScreenModal.tsx`
- `src/components/main/Modal/ModalBasedAlerts.tsx`
- `src/components/main/Modal/VerticallyCenteredModal.tsx`
- `src/components/main/common/ComponentCard.tsx`
- `src/components/main/tables/BasicTableOne.tsx`
- `src/components/ui/Alert.tsx`
- `src/components/ui/avatar/Avatar.tsx`
- `src/components/ui/avatar/AvatarText.tsx`
- `src/components/ui/dropdown/Dropdown.tsx`
- `src/components/ui/dropdown/DropdownItem.tsx`
- `src/components/ui/images/ResponsiveImage.tsx`
- `src/components/ui/images/ThreeColumnImageGrid.tsx`
- `src/components/ui/images/TwoColumnImageGrid.tsx`
- `src/hooks/useModal.ts`
- `src/lib/data/action/exampleAction.ts`
- `src/lib/data/get/exampleGet.ts`
- Finalisasi: 2026-10-15, branch `refactor/v2-structure` (turunan `v2`).
- Sesudah: 78 file TS/TSX; 64 terjangkau; 14 tidak terjangkau dipertahankan untuk fase berikutnya
  atau karena dilindungi. Semua 64 file aktif identik berdasarkan SHA256 sebelum/sesudah.
- Sebelum: 48 file target, 3.455 baris fisik → Sesudah: 0 file target. Tidak ada file kode baru.
  Angka baris ini hitungan mentah penghapusan, bukan metrik sesudah format Prettier.
- Gerbang final: `npm run lint` lulus; `npx tsc --noEmit` lulus; `npm run build` lulus (11 halaman).
  `check:size` belum tersedia dan dijadwalkan fase 7; tidak ada hasil pecahan pada fase 1a.
- Analisis impor: tidak ada pengimpor aktif ke file yang dihapus dan tidak ada impor TS lokal
  yang tidak terselesaikan. Penghapusan tidak menambah siklus, SVG, atau impor lintas fitur.
- Uji manual sesudah (smoke, bukan seluruh regresi CRUD): dashboard tetap 2/2/1/0;
  pendaftaran membuka form, validasi NIK kosong, batal, dan konfirmasi hapus; daftar permohonan
  tetap Damkar/Forklift; antrean SIAP 2 dan DIKEMBALIKAN 1; pelatihan 3; master peserta 8;
  riwayat Damkar 3 peserta/2 lulus, modal detail dan lightbox sertifikat tampil.
  Dropdown pengguna dapat dibuka. Konsol browser pada smoke terakhir tanpa error/warning.
- Batas verifikasi: pembukaan PDF sebelumnya diblokir keamanan browser; paging >12 dan durasi
  toast dengan stopwatch belum diverifikasi. Tidak diklaim lulus seluruh checklist manual.
- Temuan: tidak ada regresi teramati pada smoke. Temuan baseline tetap dicatat dan tidak
  diperbaiki dalam commit penghapusan ini. Build masih memberi peringatan deprecasi middleware.
- Panduan `REFACTOR_PLAN.md` dan `AGENT_REFACTOR_RULES.md` ikut disimpan ke Git untuk perangkat lain.
- Fase 1a selesai untuk lingkup penghapusan demo. Berikutnya fase 1c (arsip lapisan data lama);
  fase 2–7 belum dikerjakan, refactor keseluruhan belum selesai.
- Commit penghapusan Fase 1a: `7eb69c8` (`chore: hapus kode mati demo template`).

## Fase 1c — Lapisan data Prisma lama (arsip, 2026-10-15)

- Arahan pemilik (2026-10-15): memindahkan `pelaksanaanAction` sekaligus pasangan kode matinya
  (`StatusTemanK3Cell.tsx`, `statusTemanK3.ts`), karena `pelaksanaanAction` satu-satunya yang masih
  diimpor dari dalam `src`. Deviasi dari `REFACTOR_PLAN.md` fase 4 (`StatusTemanK3Cell` "tetap")
  disetujui pemilik dan dicatat di bagian Asumsi.
- Analisis keterjangkauan AST TypeScript dijalankan ulang sebelum pemindahan
  (akar: 11 `app/**/page|layout` + `src/middleware.ts`; `src/app/layout.tsx` tidak dihitung akar
  oleh skrip sementara, jadi 63 terjangkau + 1). Hasil: 95 file TS/TSX non-`.d.ts` di `src`,
  32 kandidat tidak terjangkau = 10 target fase ini + `common/StatusBadge.tsx` (keputusan fase 4)
  + 17 file `src/lib/generated/prisma/**` + `src/lib/prisma.ts` + 2 file `src/lib/supabase/**`
  + `src/app/layout.tsx` (artefak skrip, sebenarnya akar). 0 impor lokal tak terselesaikan.
  Kesepuluh file target dipastikan tidak terjangkau.
- Tag `archive/pre-cleanup` (`f1fa716`) sudah menunjuk commit yang memuat semua file target,
  sehingga tidak dibuat tag baru. `prisma/` tidak disentuh.
- Sebelum: 10 file / 1.590 baris fisik (1.435 nonkosong) di `src` →
  Sesudah: 0 file di `src`, 10 file arsip identik di `docs/legacy-data-layer/`
  (`git diff --cached --stat` = 0 insertion, 0 deletion → murni rename, isi tidak diubah).
- Pindah ke `docs/legacy-data-layer/`:
  - `action/pelaksanaanAction.ts` (235), `action/perusahaanAction.ts` (406),
    `action/pesertaAction.ts` (109), `action/trainingAction.ts` (170)
  - `get/getPelaksanaan.ts` (134), `get/getPerusahaan.ts` (185),
    `get/getPeserta.ts` (123), `get/getTraining.ts` (124)
  - `components/StatusTemanK3Cell.tsx` (80), `components/statusTemanK3.ts` (24)
- File baru: `docs/legacy-data-layer/README.md` (keterangan arsip, skema lama, sumber lengkap di
  tag `pre-refactor` / branch `build` dan `new`). Bukan barrel, bukan kode runtime.
- `src/lib/data/` sekarang hanya menyisakan `action/authAction.ts` (dipakai `SignInForm` dan
  `UserDropdown`); folder `get/` kosong hilang sendiri karena Git tidak melacak folder kosong.
- Perubahan pendukung wajib: `tsconfig.json` menambah `"docs/**"` pada `exclude` (1 baris).
  Tanpa ini `tsc` memeriksa file arsip dan gagal, karena `exclude` sebelumnya menyebut path `src/`
  yang kini tidak ada lagi. Daftar `exclude` lama sengaja tidak dirapikan (di luar lingkup tugas).
- Gerbang: lint ✔ (tanpa warning) · tsc ✔ · build ✔ (11 halaman statis) · `git diff --check` ✔ ·
  `check:size` belum tersedia (fase 7).
- Uji setelah build lewat `npm run start`: `/auth/signin` 200; `/`, `/pendaftaran`, `/antrean`,
  `/permohonan`, `/master/peserta`, `/master/training`, `/master/riwayat-kegiatan` memberi 307 ke
  `/auth/signin` sesuai middleware (tanpa sesi) — proxy tetap aktif. Uji interaktif penuh
  (upload, modal, toast) tidak diulang pada perubahan ini karena tidak ada kode runtime aktif
  yang berubah; smoke ini bukan klaim seluruh checklist manual.
- Temuan (tidak diperbaiki): tidak ada. Temuan bawaan fase 0 tetap berlaku.
- Commit penghapusan Fase 1c: `chore: arsipkan lapisan data lama ke docs/legacy-data-layer`.
- Berikutnya: Fase 2 (`refactor(mock): pecah store`). Fase 2–7 belum dikerjakan.

## Fase 2 — `lib/mock/store.tsx` (2026-10-15)

- Sebelum: 116 baris fisik / 357 baris setelah diformat Prettier printWidth 100
  → Sesudah: 11 file, terbesar `seed/pendaftaranSeed.ts` 134 baris fisik (130 nonkosong,
  data murni, batas 150); seluruh file kode ≤ 81 baris.
- File baru:
  - `src/lib/mock/types.ts` (53) — Jenis, Dok, Status, Hasil, Pendaftaran, Permohonan, Training, KelasItem
  - `src/lib/mock/constants.ts` (36) — JENIS, HASIL, BULAN
  - `src/lib/mock/pendaftaranHelpers.ts` (13) — label(), kurang()
  - `src/lib/mock/sesi.ts` (35) — formatSesi(), statusJadwal()
  - `src/lib/mock/seed/pendaftaranSeed.ts` (134), `seed/permohonanSeed.ts` (32),
    `seed/trainingSeed.ts` (15) — data murni
  - `src/lib/mock/StoreContext.tsx` (81) — type Store, Ctx, StoreProvider
  - `src/lib/mock/useStore.ts` (5) — useStore()
  - `src/lib/mock/storeActions.ts` (56) — transisi state sebagai fungsi murni (updater)
  - `src/lib/mock/store.ts` (10) — barrel `export *`, pengganti `store.tsx` yang dihapus
- `src/lib/mock/store.tsx` dihapus, tetapi **path impor `@/lib/mock/store` tetap sama** sehingga
  ke-9 pengimpor (`app/(dashboard)/layout.tsx`, `DashboardView`, `MasterPeserta`, `MasterTraining`,
  `RiwayatView`, `AntreanView`, `DokumenChips`, `PendaftaranView`, `PermohonanView`) tidak berubah.
  Barrel masih memakai `"use client"` seperti file lama dan dihapus pada fase 7.
- Nama variabel/fungsi tidak diganti. Satu-satunya perubahan bentuk: closure aksi di dalam
  `StoreProvider` diangkat menjadi fungsi murni bernama di `storeActions.ts`
  (`lepasDariPermohonan`, `tambahPendaftaran`, `ubahPendaftaran`, `hapusPendaftaran`,
  `tambahPermohonan`, `pilihPeserta`, `keluarkanPeserta`, `batalkanPermohonan`,
  `lepasPesertaPermohonan`) lalu dipanggil dengan pola yang sama (`setX(a(...))`).
- Ekivalensi perilaku diverifikasi dengan skrip sementara (memuat modul lama dari `git show HEAD`
  dan modul baru, lalu membandingkan): data seed (rows, permohonan, training, kelasList),
  JENIS, HASIL, `label`, `kurang`, `formatSesi` (6 kasus termasuk lintas bulan dan duplikat),
  `statusJadwal` (6 kasus termasuk ditunda/dibatalkan/sesi kosong), serta hasil urutan aksi
  add/update/remove/addP/pilihPeserta/keluarkan/batalkan — semua identik. Skrip sudah dihapus.
- Gerbang: lint ✔ (tanpa warning) · tsc ✔ · build ✔ (11 halaman statis, HTML `/pendaftaran`
  dan `/antrean` memuat data seed) · `git diff --check` ✔ · tanpa baris > 100 karakter di file
  baru · tanpa `<svg>` baru dan tanpa impor relatif lintas fitur di file yang disentuh.
  `check:size` masih dijadwalkan fase 7.
- Uji `npm run start`: `/auth/signin` 200, `/` dan `/permohonan` 307 ke `/auth/signin` (tanpa sesi).
  Prerender statis yang memuat data seed menjadi bukti modul mock baru jalan. Uji interaktif penuh
  (klik, modal, toast) tidak diulang; diklaim hanya sebatas bukti ekivalensi di atas.
- Penyimpangan kecil dari daftar fase 2, tanpa perubahan perilaku:
  - `PAGE_LIMIT` belum dibuat di `constants.ts`; baru akan ditambahkan pada fase 3 bersama
    penggantian `const LIMIT = 12` di 5 view.
  - `formatSesi`/`statusJadwal` diletakkan di `lib/mock/sesi.ts`, tidak digabung ke
    `lib/session-dates.ts` yang sudah ada (fungsinya berbeda: generator rentang tanggal,
    dipakai `PermohonanView`) agar tidak menyentuh file di luar tugas.
- Temuan (tidak diperbaiki): `<svg>` inline pada `UserDropdown.tsx` dan `NotificationDropdown.tsx`
  (7 kemunculan) tetap ada sesuai rencana fase 6/D4.
- Commit Fase 2: `refactor(mock): pecah store.tsx menjadi 11 file`.
- Berikutnya: Fase 3 (pembantu bersama: `labelClass`, `toOptions`, `PAGE_LIMIT`, `cekFile`,
  `usePagedSearch`). Fase 3–7 belum dikerjakan.

## Fase 3 — Pembantu bersama (2026-10-15)

- Sebelum: pengulangan di 6 view (`const lbl` ×3, `const opt` ×1, `const LIMIT = 12` ×4,
  `export const cekFile` di `PermohonanView`, pola `q`+`page`+filter+potong halaman ×4)
  → Sesudah: 4 file pembantu baru + `PAGE_LIMIT` di `constants.ts`; 0 duplikat tersisa.
- File baru (semua ≤ 19 baris nonkosong, tanpa baris > 100 karakter):
  - `src/lib/mock/constants.ts` (+3 baris) — tambah `PAGE_LIMIT = 12`
  - `src/components/main/common/formStyles.ts` — `labelClass` (menggantikan `const lbl`)
  - `src/components/main/common/options.ts` — `toOptions` (menggantikan `const opt`)
  - `src/lib/files/cekFile.ts` — `cekFile` sebagai fungsi biasa (hindari rantai ternary);
    pesan galat, regex, dan batas 3 MB sama persis
  - `src/hooks/usePagedSearch.ts` — `q`, `page`, `onSearch`, `filtered`, `data`, `totalPages`
- Penggantian di view (perubahan minimal, logika tidak diubah):
  - `labelClass`: 22 pemakaian di `MasterPeserta` (5), `PendaftaranView` (8), `PermohonanView` (9)
  - `toOptions`: 4 pemakaian di `PermohonanView`
  - `PAGE_LIMIT` + `usePagedSearch`: `MasterPeserta`, `MasterTraining`, `AntreanView`,
    `PendaftaranView`
  - `cekFile`: `PermohonanView` tidak lagi mengekspornya; `RiwayatView` mengimpor dari
    `@/lib/files/cekFile`
- Deviasi dari rencana: `usePagedSearch` dipakai **4** view, bukan 5. `PermohonanView` dan
  `RiwayatView` hanya memiliki pencarian tanpa paging (`totalPages={1}`, tanpa `slice`); memakai
  hook di sana akan memotong data ke 12 baris dan **mengubah perilaku**, jadi keduanya dibiarkan
  memakai `useState` seperti semula.
- Catatan gaya: file view sengaja **belum diformat Prettier** pada fase ini karena akan dipecah dan
  diformat pada fase 4/5. Jumlah baris > 100 karakter pada file yang disentuh tidak bertambah
  (menurun): MasterPeserta 35→34, MasterTraining 23→22, PendaftaranView 53→51, AntreanView 16→14,
  PermohonanView 63→62, RiwayatView 25→25.
- Ekivalensi diuji terprogram: `usePagedSearch` dibandingkan dengan pola lama untuk 0/1/11/12/13/25
  baris (filtered, potong halaman, `totalPages`) dan reset halaman saat pencarian → identik.
  Skrip sementara sudah dihapus.
- Gerbang: lint ✔ (tanpa warning) · tsc ✔ · build ✔ (11 halaman statis; HTML `/pendaftaran` dan
  `/antrean` tetap memuat data seed) · `git diff --check` ✔ · tanpa impor relatif lintas fitur.
  `check:size` masih dijadwalkan fase 7.
- Uji `npm run start`: `/auth/signin` 200; `/`, `/pendaftaran`, `/antrean` 307 ke `/auth/signin`
  (tanpa sesi). Uji interaktif penuh belum diulang.
- Temuan (tidak diperbaiki, konteks untuk fase 4): prerender HTML `/permohonan` tidak memuat isi
  tabel karena `PermohonanView` memakai `useSearchParams`. Diperiksa juga pada baseline tanpa
  fase 3 (build ulang setelah `git stash`) dan hasilnya sama, jadi ini perilaku bawaan, bukan
  regresi fase ini.
- Commit Fase 3: `refactor(common): tambah pembantu bersama untuk view`.
- Berikutnya: Fase 4 (pecah `PermohonanView.tsx` ±568 → ±12 file, lalu `PendaftaranView.tsx`
  ±472 → ±10 file). Fase 4–7 belum dikerjakan.

## Fase 4a — `PermohonanView.tsx` (2026-10-15)

- Sebelum: 194 baris fisik / 568 setelah diformat Prettier → Sesudah: **14 file**, terbesar
  `BuatPermohonanFields.tsx` 95 baris (tanpa baris kosong dan komentar); semua file ≤ 95 baris.
- File baru (semua di `src/components/main/permohonan/`):
  - `permohonanDefaults.ts` (26) — `kosong`, tipe `SetField`, opsi `SERTIFIKASI`, `PENYELENGGARA`
  - `usePermohonanForm.ts` (84) — state form, `set`, `ubahTraining`, `tambahSesi`, `hapusSesi`, `simpan`
  - `BuatPermohonanFields.tsx` (95) — 8 field utama (pelatihan, kelas, nomor, jenis, tipe, sertifikasi,
    penyelenggara, lokasi)
  - `SesiModeFields.tsx` (47) — radio satu hari/rentang + opsi lewati akhir pekan
  - `SesiTanggalFields.tsx` (75) — kalender, tombol tambah sesi, ringkasan, badge sesi
  - `BuatPermohonanModal.tsx` (42) — cangkang modal; komponen tetap bernama `Buat`
  - `useKelolaPermohonan.ts` (59) — peserta, antrean, pilih, unggah, konfirmasi
  - `KelolaModal.tsx` (48) — cangkang modal; komponen tetap bernama `Kelola`
  - `KelolaPesertaTable.tsx` (83) — daftar peserta + hasil + sertifikat + keluarkan
  - `KelolaPilihPeserta.tsx` (61) — centang dari antrean + tambahkan terpilih
  - `KelolaConfirms.tsx` (42) — dua ConfirmDialog
  - `PermohonanColumns.tsx` (69) — kolom DataTable + kolom aksi
  - `usePermohonanView.ts` (43) — pencarian, modal aktif, `jumlahPeserta`, `unduh`, `konfirmasiBatal`
  - `PermohonanView.tsx` (64) — perakit: PageHeader + DataTable + modal terbuka
- 2 file melewati target 100 baris → dipecah lagi menurut tanggung jawab sesuai aturan §6:
  opsi `SERTIFIKASI`/`PENYELENGGARA` dipindah dari field ke `permohonanDefaults.ts` (§3: konstanta),
  dan radio mode sesi dipisah ke `SesiModeFields.tsx`. Tidak ada pengecualian batas ukuran yang
  dipakai; seluruh file ≤ 100 baris.
- Deviasi dari daftar nama fase 4: `SesiModeFields.tsx` adalah file tambahan hasil pemecahan
  tanggung jawab di atas (rencana hanya menyebut `SesiTanggalFields.tsx`).
- `AntreanView.tsx` ikut berubah 1 baris: impor `Buat` dipindah ke
  `@/components/main/permohonan/BuatPermohonanModal` (nama ekspor `Buat` tidak diubah).
- Nama variabel, teks UI, pesan toast, dan urutan aksi tidak diubah. Yang berubah hanya bentuk:
  closure di dalam komponen menjadi hook bernama, dan `useState` yang tadinya di komponen
  dipindah ke hook dengan nilai kembalian bernama.
- Baris > 100 karakter pada file baru: 2 baris, keduanya string `className` tunggal
  (103 dan 119 karakter, masih di bawah batas keras 120). Tidak ada baris > 120 karakter.
- Verifikasi ekivalensi (skrip sementara, sudah dihapus):
  1. **HTML render identik.** Modul lama diambil dari `git HEAD`, lalu `Buat`, halaman, dan modal
     kelola (dibuka lewat parameter `?kelola=p0`) di-render dengan `react-dom/server` di dalam
     `StoreProvider` untuk lama dan baru. Hasil identik setelah menormalkan id internal React
     (`useId`): halaman tanpa modal, halaman + modal kelola, dan modal buat. Satu `aria-controls`
     tanpa id pasangan pada `SearchSelect` ada pada **kedua** versi (bawaan, bukan regresi).
  2. **Logika hook diuji** dengan simulasi render React (state palsu + re-render): 24 pemeriksaan
     lulus — `tambahSesi` (tanpa tanggal, satu hari, rentang lewati akhir pekan, duplikat, rentang
     terbalik), `hapusSesi`, `simpan` (tanpa data dan sukses, `onClose`/`onSaved`), `toggle`,
     `tambahkan`, `ubahHasil`, `konfirmasiKeluar`, `konfirmasiGanti`, pencarian, `jumlahPeserta`,
     pesan unduh, dan `konfirmasiBatal`.
- Gerbang: lint ✔ (tanpa warning) · tsc ✔ · build ✔ (11 halaman; HTML `/pendaftaran` dan `/antrean`
  tetap memuat seed) · `git diff --check` ✔ · tanpa `<svg>` baru · tanpa impor relatif lintas fitur.
  `check:size` masih dijadwalkan fase 7.
- Uji `npm run start`: `/auth/signin` 200; `/`, `/permohonan`, `/antrean` 307 ke `/auth/signin`.
  Klik-klik langsung di browser tetap belum dijalankan (batas verifikasi sama seperti fase 0/1a).
- Commit Fase 4a: `refactor(permohonan): pecah PermohonanView menjadi 14 file`.
- Berikutnya: Fase 4b (`PendaftaranView.tsx` ±472 → ±10 file). Fase 5–7 belum dikerjakan.

## Fase 4b — `PendaftaranView.tsx` (2026-10-15)

- Sebelum: 191 baris fisik / 463 setelah diformat Prettier → Sesudah: **11 file**,
  terbesar `usePendaftaranForm.ts` 99 baris (tanpa baris kosong dan komentar).
- File baru/rewrite (semua di `src/components/main/pendaftaran/`):
  - `pendaftaranStatus.ts` (23) — `statusUi`, `kosong`
  - `pendaftaranMaster.ts` (18) — `daftarMaster`, `daftarPerusahaan`, `alamatPusat`, `alamatDepot`
  - `usePendaftaranForm.ts` (99) — state form, perusahaan, depot, simpan/final
  - `usePendaftaranDokumen.ts` (40) — `pending`, `ganti`, `pilihFile`, `batalkanGanti`, `lepasFileLama`
  - `usePendaftaranView.ts` (48) — pencarian, form, `tandai`, konfirmasi lengkap/hapus
  - `PendaftaranDataDiriFields.tsx` (87) — pencarian master, NIK, HP, tempat/tanggal lahir
  - `PendaftaranPerusahaanFields.tsx` (85) — perusahaan, alamat, blok depot/cabang
  - `PendaftaranDokumenFields.tsx` (75) — daftar 5 dokumen
  - `PendaftaranFormModal.tsx` (95) — cangkang modal; komponen tetap bernama `Form`
  - `PendaftaranColumns.tsx` (64) — kolom tabel + badge status + aksi
  - `PendaftaranView.tsx` (76) — perakit: PageHeader, tabel, form, dua konfirmasi
- Nama variabel, teks UI, pesan toast, dan urutan aksi tidak diubah. `statusUi` tidak lagi
  diekspor dari `PendaftaranView` (tidak ada pengimpor lain) dan pindah ke `pendaftaranStatus.ts`.
- Deviasi dari daftar nama fase 4b (dengan alasan, sesuai aturan §6):
  - `pendaftaranMaster.ts` dan `usePendaftaranDokumen.ts` adalah file tambahan. Tanpa keduanya
    `usePendaftaranForm.ts` tetap 121–140 baris (melewati batas keras 120), jadi dipisah menurut
    tanggung jawab: derivasi perusahaan/master sebagai fungsi murni dan state dokumen sebagai hook.
  - 3 `className` > 120 karakter dipecah menjadi konstanta array-join (nilai string identik);
    2 pesan panjang dipecah dengan penyambungan string (nilai pesan identik); 5 opsi/dokumen tetap.
- Sisa baris > 100 karakter pada file baru: 2 baris, keduanya string `className` tunggal
  (117 dan 101 karakter, di bawah batas keras 120). Tidak ada baris > 120 karakter.
- Verifikasi ekivalensi (skrip sementara, sudah dihapus), 37 pemeriksaan lulus:
  1. **HTML render identik** — modul lama dari `git HEAD` (fungsi `Form` yang privat dibuka
     sementana sebagai ekspor pada salinan uji) vs baru: halaman pendaftaran, dan modal form pada
     4 kondisi (peserta baru, edit Budi dengan depot, edit Dedi tanpa dokumen, edit Siti dengan
     5 dokumen lengkap). Identik setelah menormalkan id internal React.
  2. **Logika hook** — `tandai` (kurang/lengkap), `konfirmasiLengkap`, `konfirmasiHapus`,
     `saran` dari master, `nikDup` (16 digit dan bukan), `pilihPerusahaan`, `ubahDepot`,
     `toggleDepot`, `pilih` dari master (termasuk menghapus PAKTA dan mematikan saran),
     validasi `simpan` (NIK dan data diri), `pilihFile` (format/ukuran/dokumen baru/pengganti),
     `batalkanGanti`, konfirmasi ganti sebelum `final`, `add` vs `update`, dan pembersihan
     `alamatUsaha`/`depot` saat menyimpan.
- Kesalahan yang diperbaiki: pola Prettier yang terlalu luas sempat memformat `AntreanView.tsx`
  dan `DokumenChips.tsx` (di luar lingkup). Keduanya dikembalikan dengan `git checkout`; tidak ada
  file di luar cakupan yang tersisa di commit ini.
- Gerbang: lint ✔ (tanpa warning) · tsc ✔ · build ✔ (11 halaman; HTML `/pendaftaran` tetap memuat
  seed) · `git diff --check` ✔ · tanpa `<svg>` baru · tanpa impor relatif lintas fitur.
  `check:size` masih dijadwalkan fase 7.
- Uji `npm run start`: `/auth/signin` 200; `/`, `/pendaftaran`, `/antrean`, `/permohonan` 307 ke
  `/auth/signin`. Klik langsung di browser belum dijalankan (batas verifikasi sama seperti fase lain).
- Commit Fase 4b: `refactor(pendaftaran): pecah PendaftaranView menjadi 11 file`.
- Berikutnya: Fase 5 (pindahkan `master/MasterPeserta`, `master/RiwayatView`, `master/MasterTraining`,
  `pendaftaran/AntreanView`, `master/DashboardView` ke folder fitur masing-masing dan pecah sesuai
  tabel fase 5). Fase 5–7 belum dikerjakan.

## Fase 5a — `MasterPeserta.tsx` → `peserta/` (2026-10-15)

- D2 diterapkan sesuai rekomendasi: `master/MasterPeserta.tsx` pindah ke folder fitur `peserta/`.
  Halaman `app/(dashboard)/master/peserta/page.tsx` hanya berganti path impor (menunjuk `PesertaView`).
- Sebelum: 112 baris fisik / 320 setelah diformat Prettier → Sesudah: **7 file**, terbesar
  `PesertaDetailFields.tsx` 76 baris (tanpa baris kosong dan komentar).
- File baru (semua di `src/components/main/peserta/`):
  - `usePesertaDetail.ts` (72) — `baru`, field form, daftar perusahaan, riwayat, `simpan`
  - `PesertaDetailModal.tsx` (76) — cangkang modal; komponen tetap bernama `Detail`
  - `PesertaDetailFields.tsx` (76) — identitas peserta dan helper field `T`
  - `PesertaLokasiFields.tsx` (48) — blok depot/cabang + alamatnya
  - `usePesertaView.ts` (52) — master unik per NIK, pencarian, `coba`, konfirmasi hapus
  - `PesertaColumns.tsx` (52) — kolom tabel + aksi
  - `PesertaView.tsx` (69) — perakit: PageHeader, tabel, modal detail, konfirmasi hapus
- Nama variabel, teks UI, pesan toast, dan urutan aksi tidak diubah. Nama ekspor default berubah
  dari `MasterPeserta` menjadi `PesertaView` mengikuti rencana fase 5; satu-satunya pengimpor
  (`page.tsx`) diperbarui pada commit yang sama.
- Deviasi: `PesertaLokasiFields.tsx` adalah file tambahan hasil pemecahan tanggung jawab
  (`PesertaDetailFields` semula 106 baris, melewati target 100). Satu `className` 156 karakter
  dipecah menjadi konstanta array-join; satu pesan 118 karakter dipecah dengan penyambungan string.
- Sisa baris > 100 karakter: 1 baris, string `className` tunggal 119 karakter (batas keras 120).
- Verifikasi (26 pemeriksaan, lulus): render HTML modul lama (`git HEAD`, dengan `Detail` dibuka
  sebagai ekspor pada salinan uji) vs baru untuk halaman dan modal detail pada 4 kondisi (tambah,
  Budi, Hendra, Andi) → identik; logika `usePesertaView` (master unik per NIK, `jumlahPelatihan`,
  blokir hapus saat peserta ada di permohonan, `konfirmasiHapus` + filter per NIK) dan
  `usePesertaDetail` (validasi NIK tidak valid/ganda/data belum lengkap, `pilihPerusahaan`,
  `add` dengan `masterOnly` dan `alamatUsaha` terpangkas, `update` hanya mengubah field yang
  ditentukan).
- Gerbang: lint ✔ (tanpa warning) · tsc ✔ · build ✔ (11 halaman; HTML `/master/peserta` memuat seed)
  · `git diff --check` ✔ · smoke `npm run start` ✔.
- Commit: `refactor(peserta): pecah MasterPeserta menjadi 7 file`.
- Berikutnya: Fase 5b (`master/RiwayatView.tsx` → `riwayat-kegiatan/`).

## Fase 5b — `RiwayatView.tsx` → `riwayat-kegiatan/` (2026-10-15)

- D2 diterapkan: `master/RiwayatView.tsx` pindah ke folder fitur `riwayat-kegiatan/`; halaman
  `app/(dashboard)/master/riwayat-kegiatan/page.tsx` hanya berganti path impor.
- Sebelum: 77 baris fisik / 218 setelah diformat Prettier → Sesudah: **5 file**, terbesar
  `RiwayatPesertaTable.tsx` 90 baris (tanpa baris kosong dan komentar).
- File baru (semua di `src/components/main/riwayat-kegiatan/`):
  - `useRiwayat.ts` (50) — pencarian, detail aktif, `unggah`, `konfirmasiGanti`, ringkasan peserta
  - `RiwayatColumns.tsx` (70) — kolom tabel + aksi
  - `RiwayatDetailModal.tsx` (30) — cangkang modal detail
  - `RiwayatPesertaTable.tsx` (90) — judul kolom peserta + daftar hasil/sertifikat
  - `RiwayatView.tsx` (67) — perakit: header, tabel, detail, konfirmasi ganti
- Nama ekspor default `RiwayatView` **tidak berubah**; hanya path impor di `page.tsx` yang berubah.
  Nama variabel, teks UI, pesan toast, dan urutan aksi dipertahankan.
- Satu `className` 130 karakter dipecah menjadi konstanta array-join. Sisa baris > 100 karakter:
  2 string `className` (115 dan 105) dan 1 string `description` (105), semuanya di bawah batas 120.
- Verifikasi (18 pemeriksaan, lulus): render HTML modul lama (`git HEAD`, `aktif` dipaksa `"p0"`
  pada salinan uji) vs baru — halaman tanpa modal dan modal detail `p0` (kolom peserta, badge
  hasil, nomor/masa berlaku sertifikat, tombol upload/ganti) → identik; logika `useRiwayat`:
  filter riwayat (hanya Selesai/Dibatalkan), `jumlahPeserta`/`jumlahLulus`/`jumlahScan` (3/2/1),
  pencarian, penolakan file, sertifikat baru langsung tersimpan, pengganti menunggu konfirmasi,
  dan `konfirmasiGanti`.
- Gerbang: lint ✔ (tanpa warning) · tsc ✔ · build ✔ (11 halaman; HTML
  `/master/riwayat-kegiatan` memuat seed) · smoke `npm run start` ✔.
- Commit: `refactor(riwayat-kegiatan): pecah RiwayatView menjadi 5 file`.
- Berikutnya: Fase 5c (`master/MasterTraining.tsx` → `training/`).

## Fase 5c — `MasterTraining.tsx` → `training/` (2026-10-15)

- D2 diterapkan: `master/MasterTraining.tsx` pindah ke folder fitur `training/`; halaman
  `app/(dashboard)/master/training/page.tsx` hanya berganti path impor (menunjuk `TrainingView`).
- Sebelum: 76 baris fisik / 200 setelah diformat Prettier → Sesudah: **5 file**, terbesar
  `useTrainingView.ts` **101 baris** (di atas target 100, di bawah batas keras 120 — dicatat sebagai
  penyimpangan kecil; memecahnya lagi hanya demi satu baris tidak sepadan).
- File baru (semua di `src/components/main/training/`):
  - `useTrainingView.ts` (101) — pencarian, form, `kelasDari`, `dipakai`, `buka`, `tambahK`,
    `hapusK`, `simpan`, `coba`, `konfirmasiHapus`, `tutupForm`
  - `KelasFields.tsx` (49) — daftar kelas dan penambahan cepat (termasuk Enter)
  - `TrainingFormModal.tsx` (50) — cangkang modal tambah/edit
  - `TrainingColumns.tsx` (53) — kolom tabel + aksi
  - `TrainingView.tsx` (81) — perakit: header, tabel, form, konfirmasi hapus
- Nama variabel, teks UI, pesan toast, dan urutan aksi dipertahankan. Nama ekspor default berubah
  dari `MasterTraining` menjadi `TrainingView` mengikuti rencana fase 5; pengimpor tunggal
  (`page.tsx`) diperbarui pada commit yang sama.
- Verifikasi (29 pemeriksaan, lulus): render HTML modul lama (`git HEAD` dengan `edit`/`nama`/`ks`
  diisi pada salinan uji agar modal terbuka) vs baru — halaman, form tambah, dan form edit → identik;
  logika `useTrainingView`: `kelasDari`, penolakan hapus kelas yang dipakai permohonan, hapus kelas
  bebas, tambah kelas (duplikat case-insensitive ditolak), `simpan` pada edit (id kelas lama
  dipertahankan) dan pada tambah (pelatihan baru di urutan pertama, nama terpangkas), validasi nama
  wajib, `coba` yang memblokir pelatihan terpakai, serta `konfirmasiHapus` untuk pelatihan + kelasnya.
- Gerbang: lint ✔ (tanpa warning) · tsc ✔ · build ✔ (11 halaman; HTML `/master/training` memuat seed)
  · `git diff --check` ✔.
- Commit: `refactor(training): pecah MasterTraining menjadi 5 file`.
- Berikutnya: Fase 5d (`pendaftaran/AntreanView.tsx` → `antrean/` dan `master/DashboardView.tsx`
  → `dashboard/`).

## Fase 5d — `AntreanView.tsx` → `antrean/` dan `DashboardView.tsx` → `dashboard/` (2026-10-15)

- D2 diterapkan dan folder `master/` kini kosong lalu dihapus. Halaman `app/(dashboard)/antrean/page.tsx`
  dan `app/(dashboard)/page.tsx` hanya berganti path impor.
- **Antrean.** Sebelum: 71 baris fisik / 160 setelah diformat → Sesudah: **4 file**, terbesar
  `AntreanView.tsx` 85 baris (tanpa baris kosong dan komentar).
  - `useAntrean.ts` (57) — tab, pencarian, `count`, `kirim`, `gantiTab`, `unduh`, `router`
  - `AntreanColumns.tsx` (56) — kolom tabel; kolom Catatan hanya pada tab dikembalikan
  - `AntreanKembalikanModal.tsx` (49) — modal pengembalian + catatan
  - `AntreanView.tsx` (85) — perakit: header, tombol tab, tabel, modal buat, modal kembalikan
- **Dashboard.** `master/DashboardView.tsx` (26 baris) dipindah apa adanya ke `dashboard/` dan
  diformat Prettier; satu `className` 121 karakter dipecah menjadi konstanta array-join sehingga
  seluruh baris ≤ 100 karakter. Nama ekspor `DashboardView` tidak berubah.
- Nama variabel, teks UI, pesan toast, dan urutan aksi dipertahankan. Impor `DokumenChips` pada
  antrean kini memakai alias `@/components/main/pendaftaran/DokumenChips` (bukan relatif) karena
  pindah folder. `type Tab` kini diekspor dari `useAntrean.ts`.
- Penanganan baris panjang: kelas tombol tab dibangun dari tiga konstanta + konkatenasi (nilai string
  identik) karena template literal tidak boleh dipecah; kelas `textarea` 250 karakter dipecah
  menjadi konstanta array-join. Tidak ada baris > 120 karakter di seluruh file fase ini.
- Verifikasi (17 pemeriksaan, lulus): render HTML modul lama (`git HEAD`; tab dan `target` diisi pada
  salinan uji agar kolom catatan/modal terbuka) vs baru — halaman antrean tab SIAP (termasuk modal
  tertutup), tabel tab DIKEMBALIKAN (kolom Catatan, aksi tanpa tombol Kembalikan), modal kembalikan,
  dan dashboard → identik; logika `useAntrean`: `count` per tab, filter per tab, reset halaman saat
  ganti tab, catatan wajib, `update` dengan status DIKEMBALIKAN dan catatan terpangkas, serta pesan
  unduh ZIP.
- Gerbang: lint ✔ (tanpa warning) · tsc ✔ · build ✔ (11 halaman; HTML `/antrean` dan `/` memuat seed)
  · `git diff --check` ✔ · `master/` tidak lagi ada.
- Commit: `refactor(antrean): pecah AntreanView; pindah DashboardView ke dashboard/`.
- Fase 5 selesai. Berikutnya: Fase 6 (layout dan template, D4).

## Fase 6a — Layout dan template: DataTable, DatePickerInput, AppHeader, UserDropdown, Alert (2026-10-15)

- D4 diterapkan (template ikut dirapikan, prioritas terakhir). Empat file terbesar dipecah dan satu
  file dikecilkan; seluruh SVG inline yang lama dipindah apa adanya ke `src/icons/`.
- Hasil per file (baris nonkosong sebelum → sesudah):
  - `common/DataTable.tsx` 153 → `DataTable.tsx` 87, `DataTableBody.tsx` 73,
    `DataTablePagination.tsx` 30, `dataTableTypes.ts` 35
  - `common/DatePickerInput.tsx` 192 → `DatePickerInput.tsx` 74, `DatePickerCalendar.tsx` 78,
    `DatePickerHeader.tsx` 71, `DatePickerDays.tsx` 58, `useDatePicker.ts` 76, `dateUtils.ts` 39
  - `layout/AppHeader.tsx` 165 → `AppHeader.tsx` 58, `HeaderSidebarToggle.tsx` 27,
    `HeaderSearch.tsx` 56, `HeaderActions.tsx` 32
  - `Dropdown/UserDropdown.tsx` 161 → `UserDropdown.tsx` 40, `UserDropdownMenu.tsx` 52,
    `userMenuItems.ts` 17
  - `ui/alert/Alert.tsx` 137 → 74 (tanpa dipecah; hanya ikon yang dikeluarkan)
- Ikon inline dipindah apa adanya ke berkas baru di `src/icons/` (dikecualikan dari batas ukuran):
  `headerIcons.tsx` (4 ikon header), `userMenuIcons.tsx` (5 ikon menu pengguna, diekstrak dengan
  skrip agar path SVG tidak berubah satu karakter pun), `alertIcons.tsx` (4 ikon Alert).
  Tidak ada `<svg>` inline baru di `src/components/main`.
- Deviasi dari daftar fase 6: `HeaderActions.tsx`, `DatePickerHeader.tsx`, `DatePickerDays.tsx`,
  `DataTableBody.tsx`, dan tiga berkas ikon adalah hasil pemecahan lanjutan karena file hasil
  pemecahan pertama masih melewati batas keras 120 baris (`DataTable` 123, `DatePickerCalendar` 166).
- Baris panjang: kelas yang tidak bisa dipisah Prettier dikeluarkan menjadi konstanta array-join
  (nilai string identik) atau konkatenasi untuk kelas yang memuat keadaan (`tab`, `isOpen`, `disabled`).
  Seluruh file fase ini tanpa baris > 120 karakter selain berkas ikon (dikecualikan).
- Verifikasi (semuanya lulus, skrip sementara sudah dihapus):
  - `DataTable`: 4 kondisi (data, kosong, memuat, berpaginasi) → HTML identik dengan file lama.
  - `DatePickerInput`: 4 kondisi (kosong, terisi + class, disabled, kalender terbuka) → identik.
    Portal dirender di tempat pada harness karena renderer server tidak mendukung portal.
  - `AppHeader`: header dengan menu aplikasi tertutup → identik (termasuk 4 ikon hasil pemindahan).
  - `UserDropdown`: tertutup dan terbuka (`useState` dipaksa `true` pada salinan uji) → identik
    (termasuk isi menu, ikon, dan form keluar).
  - `Alert`: 4 varian + varian dengan tautan → identik (termasuk 4 ikon hasil pemindahan).
- Gerbang: lint ✔ (tanpa warning) · tsc ✔ · build ✔ (11 halaman). Commit ini belum menyentuh
  file lain yang masih punya baris panjang; itu dikerjakan di fase 6b.
- Commit: `refactor(template): pecah DataTable, DatePickerInput, AppHeader, UserDropdown, Alert`.
- Berikutnya: Fase 6b (rapikan `NotificationDropdown`, `SidebarNavItem`, dan baris panjang sisa).

## Fase 6b — Rapikan baris panjang sisa (2026-10-15)

- Prettier `--print-width 100` dijalankan pada seluruh file tulisan tangan di `src/`
  (`src/lib/generated/**` dikecualikan karena kode hasil generate Prisma). Sisa 38 baris
  > 120 karakter di 17 file template dipecah menjadi konstanta array-join / konkatenasi
  (nilai string identik), termasuk `NotificationDropdown`, `SidebarNavItem`, `ActionButton`,
  `InputField`, `SearchSelect`, `Select`, `Checkbox`, `Pagination`, `modal`, `NotificationItem`,
  `AppSidebar`, `SidebarLogo`, `Dropdown/index`, `ThemeToggler`, `ToastContext`, `Button`,
  dan `app/(dashboard)/layout.tsx`.
- Hasil: **0 file > 120 baris** dan **0 baris > 120 karakter** untuk seluruh `src/`
  (kecuali `src/lib/mock/seed/**`, `src/icons/**`, `src/lib/generated/**`).
- Verifikasi:
  - **HTML prerender 10/10 halaman identik** sebelum vs sesudah (nama chunk `<script>`
    dinormalkan karena memang berubah). Dibuktikan dengan dua build terpisah
    (`git stash` → build "sebelum" → `stash pop` → build "sesudah").
  - **16 pemeriksaan komponen** yang tidak ikut ter-render di halaman: `Select` (2 kondisi),
    `Checkbox` (3), `SearchSelect` (2), `Modal` (4), `Pagination` (2), `Dropdown` terbuka,
    `NotificationItem`, dan `ToastProvider` → HTML identik.
  - tsc ✔ · lint ✔ (tanpa warning) · build ✔ (11 halaman).
- **Regresi yang ditemukan dan dibatalkan:** pekerjaan perapian ini sempat mengubah nilai
  `tone` tombol aksi di `PendaftaranColumns`, `PermohonanColumns`, `PesertaColumns`,
  `RiwayatColumns`, `TrainingColumns` (mis. `info` → `warning`, dan penambahan `tone` pada
  tombol yang semula tanpa tone), serta **mengganti `src/icons/eye.svg`** dengan ikon lain.
  Ketahuan dari perbandingan HTML. Kelima file kolom dan `eye.svg` dikembalikan ke HEAD
  (`git checkout HEAD --`), lalu build dibandingkan ulang sampai 10/10 identik. Pelajaran:
  perubahan mekanis tetap harus diverifikasi lewat render, bukan hanya tsc/lint.
- Commit: `chore(format): rapikan baris panjang sisa template`.
- Berikutnya: Fase 7 (ESLint, `check:size`, aturan ke `AGENTS.md`, hapus barrel store).

## Fase 7 — Kunci agar tidak kembali berantakan (2026-11-05)

- **Aturan ESLint** (`eslint.config.mjs`): `max-lines` 120 (abaikan baris kosong/komentar),
  `max-len` 120 (string, template literal, dan URL dikecualikan), `max-lines-per-function` 90 (warn),
  dan `max-statements-per-line` 1 — semuanya untuk `src/**/*.{ts,tsx}` dengan pengecualian
  `src/lib/mock/seed/**`, `src/icons/**`, dan `src/lib/generated/**` (kode hasil generate Prisma).
  Lint bersih tanpa warning setelah dua fungsi diekstrak (lihat di bawah).
- **`scripts/check-size.sh` + `npm run check:size`**: gagal bila ada file > 120 baris (non-kosong)
  atau baris > 120 karakter. Pengecualian: data seed, ikon, dan kode hasil generate Prisma
  (disetujui pemilik 2026-11-05 karena berkas generate bisa ribuan baris). Skrip melewati berkas
  yang sudah dihapus tetapi masih tercatat di index. Hasil: **bersih untuk seluruh `src/`**.
- **Dua file yang masih > 120 baris** setelah format dipecah:
  - `SearchSelect.tsx` 126 → `SearchSelect.tsx` + `SearchSelectList.tsx` (daftar opsi, tipe
    `SearchOption`). Perilaku combobox (fokus, keyboard, aria, teks kosong) tidak berubah.
  - `NotificationDropdown.tsx` 132 → 2 SVG inline (lonceng & silang) dipindah apa adanya ke
    `src/icons/notificationIcons.tsx`; file turun ke ±85 baris.
- **Dua fungsi > 90 baris** diekstrak agar lint tanpa warning: `patchPerusahaan` (ke
  `pendaftaranMaster.ts`) untuk `usePendaftaranForm`, dan `susunTraining`/`susunKelas` (fungsi murni
  di file yang sama) untuk `useTrainingView`.
- **Barrel `src/lib/mock/store.ts` dihapus.** 46 berkas diperbarui agar mengimpor modul langsung
  (`@/lib/mock/types`, `constants`, `pendaftaranHelpers`, `sesi`, `useStore`, `StoreContext`,
  `storeActions`), tipe memakai `import type`. Tidak ada lagi impor ke barrel.
- **`AGENTS.md`**: bagian "Cara kerja agent" kini menyebut `npm run check:size`, batas ukuran
  (≤ 100 baris, batas keras 120; satu fungsi ≤ 90 baris), dan kewajiban Prettier print-width 100.
  Isi `AGENT_REFACTOR_RULES.md` ditempel sebagai bagian "Aturan Refactor" (disalin apa adanya).
- Keputusan pemilik yang dicatat: (1) `check:size` mengecualikan `src/lib/generated/`;
  (2) file hasil pecahan pada rentang 101–117 baris **tidak perlu** dipecah lagi selama di bawah
  batas keras 120.
- Verifikasi (15 pemeriksaan lulus, skrip sementara dihapus):
  - render HTML `SearchSelect` (tertutup, terbuka, terbuka tanpa hasil + allowCustom) lama vs baru;
  - render `NotificationDropdown` (tertutup dan terbuka) lama vs baru;
  - logika `useTrainingView.simpan` (tambah dan edit) serta `usePendaftaranForm.pilihPerusahaan`
    (depot, kantor pusat, perusahaan baru) lama vs baru → hasil identik.
  - Barrel dihapus: `npx tsc --noEmit` bersih dan build tetap menghasilkan 11 halaman dengan data
    seed pada tiap halaman (perubahan hanya jalur impor, modul yang dieksekusi sama).
- Gerbang akhir fase 7: `npm run lint` ✔ (tanpa warning) · `npx tsc --noEmit` ✔ · `npm run build` ✔
  (11 halaman) · `npm run check:size` ✔ · tanpa `<svg>` inline baru di `src/components/main`
  (ikon lama sudah dipindah ke `src/icons`).
- Batas verifikasi yang tetap berlaku (tidak berubah sejak fase 0): uji klik langsung di browser,
  paging > 12 baris, durasi toast, dan pembukaan PDF belum dijalankan dalam sesi refactor ini.
  Prerender `/permohonan` kosong karena `useSearchParams` (perilaku bawaan, sudah dicatat).
- Temuan (tidak diperbaiki, di luar lingkup refactor): dua pendaftaran dengan NIK sama masih bisa
  dibuat dari master (bawaan fase 0); peringatan deprecasi middleware pada build.
- **Refactor v2 dinyatakan selesai** untuk lingkup rencana: fase 0–7 rampung, `check:size` bersih
  untuk seluruh `src/`.
