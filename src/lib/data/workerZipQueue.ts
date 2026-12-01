import { prisma } from "@/lib/prisma";
import { hapusZip } from "./r2Zip";

export const masaSewa = 45000;

export async function ambilJobZip() {
  const hasil = await prisma.$queryRaw<{ id: string }[]>`
    UPDATE tugas_unduh
    SET status = 'BERJALAN', tahap = 'Menyiapkan',
        kedaluwarsa_at = (clock_timestamp() AT TIME ZONE 'UTC') + interval '45 seconds'
    WHERE id = (
      SELECT id FROM tugas_unduh WHERE status = 'ANTRE'
      ORDER BY created_at, id FOR UPDATE SKIP LOCKED LIMIT 1
    )
    RETURNING id
  `;
  return hasil[0] ? prisma.tugasUnduh.findUnique({ where: { id: hasil[0].id } }) : null;
}

export async function bersihkanJobZip() {
  const sekarang = new Date();
  await prisma.tugasUnduh.updateMany({
    where: { status: "BERJALAN", kedaluwarsaAt: { lte: sekarang } },
    data: { status: "GAGAL", pesanGalat: "ZIP_TERPUTUS", tahap: "Terputus" },
  });
  const habis = await prisma.tugasUnduh.findMany({
    where: {
      status: { in: ["SELESAI", "GAGAL", "DIBATALKAN"] },
      kedaluwarsaAt: { lte: sekarang },
      pathHasil: { not: null },
    },
    orderBy: { kedaluwarsaAt: "asc" },
    take: 20,
    select: { id: true, pathHasil: true },
  });
  for (const job of habis) {
    if (!job.pathHasil) continue;
    try {
      await hapusZip(job.pathHasil);
      await prisma.tugasUnduh.updateMany({
        where: { id: job.id, pathHasil: job.pathHasil },
        data: { pathHasil: null },
      });
    } catch {
      console.warn("Pembersihan ZIP akan dicoba lagi.");
    }
  }
}
