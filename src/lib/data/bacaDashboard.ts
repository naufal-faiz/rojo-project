import { prisma } from "@/lib/prisma";
import { hariJakarta } from "./filterJadwal";

export async function bacaDashboard() {
  const hari = hariJakarta();
  const scope = { deletedAt: null, status: "AKTIF" } as const;
  const [antrean, berjalan, mendatang] = await prisma.$transaction(
    [
      prisma.pesertaPelaksanaan.count({
        where: {
          deletedAt: null,
          statusPendaftaran: "SIAP",
          pelaksanaanId: null,
          peserta: { deletedAt: null },
        },
      }),
      prisma.pelaksanaan.count({
        where: {
          ...scope,
          AND: [
            { sesi: { some: { tanggal: { lte: hari } } } },
            { sesi: { some: { tanggal: { gte: hari } } } },
          ],
        },
      }),
      prisma.pelaksanaan.count({
        where: {
          ...scope,
          sesi: { some: {}, every: { tanggal: { gt: hari } } },
        },
      }),
    ],
    { isolationLevel: "RepeatableRead" },
  );
  return { antrean, berjalan, mendatang };
}
