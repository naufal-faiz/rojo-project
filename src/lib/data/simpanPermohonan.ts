import { prisma } from "@/lib/prisma";
import { bersihkanPermohonan, type InputPermohonan } from "./permohonanInput";
import type { HasilData } from "./pesertaInput";
import { idValid } from "./dokumenInput";

export async function simpanPermohonan(
  id: string | null,
  input: InputPermohonan,
): Promise<HasilData<string>> {
  const valid = bersihkanPermohonan(input);
  if (typeof valid === "string") return { sukses: false, kode: valid };
  if (!idValid(input.kelas)) return { sukses: false, kode: "KELAS_TIDAK_AKTIF" };
  return prisma.$transaction(
    async (tx): Promise<HasilData<string>> => {
      const kelas = await tx.kelas.findFirst({
        where: { id: input.kelas, deletedAt: null, training: { deletedAt: null } },
        select: { id: true },
      });
      if (!kelas) return { sukses: false, kode: "KELAS_TIDAK_AKTIF" };
      const data = { ...valid.data, kelasId: kelas.id };
      const create = valid.tanggal.map((tanggal) => ({ tanggal }));
      if (!id) {
        const p = await tx.pelaksanaan.create({ data: { ...data, sesi: { create } } });
        return { sukses: true, data: p.id };
      }
      const berubah = await tx.pelaksanaan.updateMany({
        where: { id, deletedAt: null, status: { not: "DIBATALKAN" } },
        data,
      });
      if (!berubah.count) return { sukses: false, kode: "PERMOHONAN_TIDAK_AKTIF" };
      await tx.sesiPelaksanaan.deleteMany({
        where: { pelaksanaanId: id, tanggal: { notIn: valid.tanggal } },
      });
      const sekarang = await tx.sesiPelaksanaan.findMany({
        where: { pelaksanaanId: id },
        select: { tanggal: true },
      });
      const sudahAda = new Set(sekarang.map((s) => +s.tanggal));
      await tx.sesiPelaksanaan.createMany({
        data: create
          .filter((s) => !sudahAda.has(+s.tanggal))
          .map((s) => ({ ...s, pelaksanaanId: id })),
      });
      return { sukses: true, data: id };
    },
    { isolationLevel: "Serializable" },
  );
}
