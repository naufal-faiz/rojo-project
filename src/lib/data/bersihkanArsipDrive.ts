import { prisma } from "@/lib/prisma";
import { folderEnv, klienDrive, type Drive } from "./googleDrive";
import { alamatFileDrive, metadataDrive } from "./metadataDrive";

async function hapusArsip(drive: Drive, folder: string, id: string, batas: Date) {
  return prisma.$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT id FROM dokumen WHERE id = CAST(${id} AS uuid) FOR UPDATE`;
      const row = await tx.dokumen.findFirst({
        where: { id, status: "ARSIP", pending: false, deletedAt: null, archivedAt: { lte: batas } },
        select: { id: true, driveFileId: true },
      });
      if (!row) return false;
      const dipakai = await tx.dokumen.findFirst({
        where: {
          driveFileId: row.driveFileId,
          deletedAt: null,
          status: { in: ["AKTIF", "PENDING"] },
        },
        select: { id: true },
      });
      if (dipakai) return false;
      const file = await metadataDrive(drive, row.driveFileId);
      if (file?.parents?.length !== 1 || file.parents[0] !== folder) return false;
      await drive(alamatFileDrive(row.driveFileId), { method: "DELETE" });
      await tx.dokumen.update({ where: { id }, data: { deletedAt: new Date() } });
      return true;
    },
    { timeout: 45000 },
  );
}

export async function bersihkanArsipDrive(sekarang = new Date()) {
  const batas = new Date(sekarang.getTime() - 30 * 24 * 3600000);
  const folder = folderEnv("GOOGLE_DRIVE_ARCHIVE_FOLDER_ID");
  const drive = await klienDrive();
  let terakhir: string | undefined;
  const hasil = { terhapus: 0, dilewati: 0, gagal: 0 };

  for (;;) {
    const rows = await prisma.dokumen.findMany({
      where: {
        status: "ARSIP",
        pending: false,
        deletedAt: null,
        archivedAt: { lte: batas },
        ...(terakhir ? { id: { gt: terakhir } } : {}),
      },
      select: { id: true },
      orderBy: { id: "asc" },
      take: 100,
    });
    if (!rows.length) return hasil;
    for (const { id } of rows) {
      try {
        if (await hapusArsip(drive, folder, id, batas)) hasil.terhapus++;
        else hasil.dilewati++;
      } catch {
        hasil.gagal++;
      }
    }
    terakhir = rows.at(-1)?.id;
  }
}
