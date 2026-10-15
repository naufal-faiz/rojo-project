# legacy-data-layer — lapisan data lama (arsip)

Isi folder ini **bukan** bagian dari aplikasi yang berjalan. Kode di sini dulunya ada di `src/`
dan sudah dipindahkan keluar agar tidak ikut `lint`, `tsc`, maupun `build`.
File **tidak diubah isinya** (murni `git mv`), jadi impor alias di dalamnya
(`@/lib/prisma`, `@/lib/generated/prisma/enums`) sengaja dibiarkan seperti semula.

**Semua file di sini ditulis untuk skema lama dan harus disesuaikan dulu sebelum dipakai lagi.**

Alasan diarsipkan: skema lama memakai model `tingkatan`, `pic`, dan `perusahaanPic`, sedangkan
`prisma/schema.prisma` v2 memakai `Kelas`, `Dokumen`, dan `StatusPendaftaran`. Alur aplikasi
sekarang belum terhubung ke database (memakai state `src/lib/mock/store.tsx`).

## Isi

| Folder | File | Catatan |
|---|---|---|
| `get/` | `getPelaksanaan`, `getPerusahaan`, `getPeserta`, `getTraining` | query baca Prisma (`cache`) |
| `action/` | `pelaksanaanAction`, `perusahaanAction`, `pesertaAction`, `trainingAction` | server action Prisma (`"use server"`) |
| `components/` | `StatusTemanK3Cell.tsx`, `statusTemanK3.ts` | kode UI lama penanda status TemanK3; hanya dipakai `pelaksanaanAction`, dan sudah tidak terjangkau dari route mana pun |

## Yang tidak diarsipkan

- `src/lib/data/action/authAction.ts` masih dipakai (`SignInForm`, `UserDropdown`), tetap di `src/`.
- `src/lib/prisma.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/uploadImage.ts`,
  `src/lib/generated/prisma/**`, dan `prisma/` tidak disentuh (dilindungi aturan refactor).

## Saat backend dikerjakan

Pakai file ini sebagai rujukan pola, lalu tulis ulang sesuai `prisma/schema.prisma` v2.
Sumber lengkap versi lama tetap tersedia di tag `pre-refactor` dan branch `build`/`new`.
