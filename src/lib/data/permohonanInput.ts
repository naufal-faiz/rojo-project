import {
  JenisKegiatan,
  JenisSertifikasi,
  Penyelenggara,
  TipePelaksanaan,
} from "@/lib/generated/prisma/enums";
import type { Permohonan } from "@/lib/mock/types";

export type InputPermohonan = Pick<
  Permohonan,
  | "no"
  | "kelas"
  | "jenis"
  | "tipe"
  | "lokasi"
  | "penyelenggara"
  | "sertifikasi"
  | "sesi"
  | "catatan"
  | "status"
>;

function nilai<T extends string>(opsi: Record<T, T>, input: unknown): T | undefined {
  return typeof input === "string" && Object.hasOwn(opsi, input) ? opsi[input as T] : undefined;
}

export function bersihkanPermohonan(input: InputPermohonan) {
  if (!input || !Array.isArray(input.sesi) || !input.sesi.length)
    return "SESI_TIDAK_VALID" as const;
  const tanggal = [...new Set(input.sesi)].map((v) => {
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
    const hari = new Date(v + "T00:00:00.000Z");
    return !isNaN(+hari) && hari.toISOString().slice(0, 10) === v ? hari : null;
  });
  if (tanggal.some((v) => v === null)) return "SESI_TIDAK_VALID" as const;
  const jenisKegiatan = nilai(JenisKegiatan, input.jenis);
  const tipePelaksanaan = nilai(TipePelaksanaan, input.tipe);
  const penyelenggara = nilai(Penyelenggara, input.penyelenggara);
  const jenisSertifikasi = nilai(JenisSertifikasi, input.sertifikasi);
  const { status } = input;
  if (
    !jenisKegiatan ||
    !tipePelaksanaan ||
    !penyelenggara ||
    !jenisSertifikasi ||
    (status !== "AKTIF" && status !== "DITUNDA")
  )
    return "PERMOHONAN_TIDAK_VALID" as const;
  const opsional = (v: unknown) => (typeof v === "string" ? v.trim() || null : null);
  return {
    tanggal: tanggal.filter((v): v is Date => v !== null),
    data: {
      noPermohonan: opsional(input.no),
      lokasi: opsional(input.lokasi),
      catatan: opsional(input.catatan),
      jenisKegiatan,
      tipePelaksanaan,
      penyelenggara,
      jenisSertifikasi,
      status,
    },
  };
}
