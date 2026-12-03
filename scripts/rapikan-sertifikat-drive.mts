import { prisma } from "../src/lib/prisma";
import { cariDrive, pindahDrive } from "../src/lib/data/driveDokumen";
import { folderSertifikat } from "../src/lib/data/folderPesertaDrive";
import { klienDrive } from "../src/lib/data/googleDrive";
import { kunciPeserta } from "../src/lib/data/kunciPeserta";
import { metadataDrive } from "../src/lib/data/metadataDrive";
import { permohonanSelesai } from "../src/lib/data/filterJadwal";
import type { Prisma } from "../src/lib/generated/prisma/client";

const filter = {
  jenis: "SERTIFIKAT",
  status: "AKTIF",
  deletedAt: null,
  pending: false,
  pendaftaran: {
    hasil: "LULUS",
    deletedAt: null,
    statusPendaftaran: "DIPAKAI",
    peserta: { deletedAt: null },
    pelaksanaan: permohonanSelesai(),
  },
} satisfies Prisma.DokumenWhereInput;

async function main() {
  const terapkan = process.argv.includes("--apply");
  const rows = await prisma.dokumen.findMany({
    where: filter,
    select: { id: true, pendaftaran: { select: { pesertaId: true } } },
  });
  const hitung = { siap: 0, dipindah: 0, sudah: 0, dilewati: 0, gagal: 0 };
  if (!rows.length) {
    console.log(hitung);
    return;
  }
  const drive = await klienDrive();
  for (const { id, pendaftaran } of rows) {
    if (!pendaftaran) continue;
    try {
      const hasil = await prisma.$transaction(
        async (tx) => {
          await kunciPeserta(tx, pendaftaran.pesertaId);
          const row = await tx.dokumen.findFirst({
            where: { ...filter, id },
            select: {
              driveFileId: true,
              pendaftaran: { select: { peserta: { select: { driveFolderId: true } } } },
            },
          });
          const induk = row?.pendaftaran?.peserta.driveFolderId;
          if (!row || !induk) return "dilewati";
          const file = await metadataDrive(drive, row.driveFileId);
          if (!file || file.trashed || file.parents?.length !== 1) return "dilewati";
          const tujuan = await cariDrive(drive, induk, "sertifikat");
          if (tujuan?.id === file.parents[0]) return "sudah";
          if (file.parents[0] !== induk) return "dilewati";
          if (!terapkan) return "siap";
          const folder = await folderSertifikat(drive, induk);
          await pindahDrive(drive, row.driveFileId, folder, induk);
          return "dipindah";
        },
        { timeout: 80000 },
      );
      hitung[hasil]++;
    } catch {
      hitung.gagal++;
    }
  }
  console.log(hitung);
  if (hitung.gagal) process.exitCode = 1;
}

try {
  await main();
} catch {
  console.error("Pengecekan folder sertifikat gagal. Periksa koneksi dan kredensial development.");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
