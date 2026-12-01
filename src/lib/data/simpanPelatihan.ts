import { prisma } from "@/lib/prisma";
import type { DraftKelas, HasilPelatihan } from "./pelatihanTypes";

export async function simpanPelatihan(
  id: string | null,
  versi: string | null,
  nama: string,
  kelas: DraftKelas[],
): Promise<HasilPelatihan> {
  return prisma.$transaction(
    async (tx): Promise<HasilPelatihan> => {
      if (!id) {
        await tx.training.create({
          data: { nama, kelas: { create: kelas.map((k) => ({ nama: k.nama })) } },
        });
        return { sukses: true };
      }

      const lama = await tx.training.findFirst({
        where: { id, deletedAt: null },
        select: { updatedAt: true, kelas: { where: { deletedAt: null }, select: { id: true } } },
      });
      if (!lama || lama.updatedAt.toISOString() !== versi) {
        return { sukses: false, kode: "DATA_BERUBAH" };
      }
      const idLama = new Set(lama.kelas.map((k) => k.id));
      const idTetap = new Set(kelas.flatMap((k) => (k.id ? [k.id] : [])));
      if ([...idTetap].some((key) => !idLama.has(key))) {
        return { sukses: false, kode: "DATA_BERUBAH" };
      }

      const diarsipkan = [...idLama].filter((key) => !idTetap.has(key));
      if (
        diarsipkan.length &&
        (await tx.pelaksanaan.findFirst({
          where: { kelasId: { in: diarsipkan }, status: "AKTIF", deletedAt: null },
          select: { id: true },
        }))
      ) {
        return { sukses: false, kode: "KELAS_DIPAKAI" };
      }

      const waktuHapus = new Date();
      await tx.training.update({
        where: { id },
        data: {
          nama,
          kelas: {
            updateMany: { where: { id: { in: diarsipkan } }, data: { deletedAt: waktuHapus } },
            update: kelas.flatMap((k) =>
              k.id ? [{ where: { id: k.id }, data: { nama: k.nama } }] : [],
            ),
            create: kelas.filter((k) => !k.id).map((k) => ({ nama: k.nama })),
          },
        },
      });
      return { sukses: true, diarsipkan, waktuHapus: waktuHapus.toISOString() };
    },
    { isolationLevel: "Serializable" },
  );
}
