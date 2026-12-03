import type { JenisNotifikasiAktivitas } from "@/lib/generated/prisma/enums";

export type NotifikasiAktivitas = {
  id: string;
  jenis: JenisNotifikasiAktivitas;
  nama: string | null;
  alasan: string | null;
  dibuat: string;
  dibaca: boolean;
  href: string | null;
};

export type DaftarNotifikasiAktivitas = { daftar: NotifikasiAktivitas[]; belumDibaca: number };
