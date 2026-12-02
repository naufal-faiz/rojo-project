import { prisma } from "@/lib/prisma";
import type { JenisDokumen, Prisma } from "@/lib/generated/prisma/client";
import { dokumenAktif, gunakanDokumen } from "./bacaPeserta";
import { klienDrive, type Drive } from "./googleDrive";
import { alamatFileDrive, metadataDrive } from "./metadataDrive";

function milikPeserta(pesertaId: string): Prisma.DokumenWhereInput {
  return {
    ...dokumenAktif,
    OR: [
      { pesertaId, peserta: { deletedAt: null } },
      { pendaftaran: { pesertaId, deletedAt: null, peserta: { deletedAt: null } } },
    ],
  };
}

const pilih = {
  id: true,
  namaFile: true,
  driveFileId: true,
  checksumMd5: true,
  jenis: true,
  createdAt: true,
} as const;

async function cek(drive: Drive, row: Prisma.DokumenGetPayload<{ select: typeof pilih }>) {
  const file = await metadataDrive(drive, row.driveFileId);
  if (!file || file.trashed) return "HILANG";
  if (file.md5Checksum !== row.checksumMd5) return "ISI_BERUBAH";
  return file.name === row.id ? null : "NAMA_BERUBAH";
}

export async function cekSinkronDrive(pesertaId: string) {
  const rows = await prisma.dokumen.findMany({
    where: milikPeserta(pesertaId),
    select: pilih,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
  });
  if (!rows.length) return { diperiksa: 0, masalah: [] };
  const aktif = rows.filter((d) => gunakanDokumen(d));
  const drive = await klienDrive();
  const masalah: {
    id: string;
    nama: string;
    jenis: JenisDokumen;
    status: NonNullable<Awaited<ReturnType<typeof cek>>>;
  }[] = [];
  for (let i = 0; i < aktif.length; i += 4) {
    const hasil = await Promise.all(
      aktif.slice(i, i + 4).map(async (row) => {
        const status = await cek(drive, row);
        return status
          ? ({ id: row.id, nama: row.namaFile, jenis: row.jenis, status } as const)
          : null;
      }),
    );
    for (const item of hasil) if (item) masalah.push(item);
  }
  return { diperiksa: aktif.length, masalah };
}

export async function pulihkanNamaDrive(pesertaId: string, id: string) {
  const row = await prisma.dokumen.findFirst({
    where: { ...milikPeserta(pesertaId), id },
    select: pilih,
  });
  if (!row || !gunakanDokumen(row)) return false;
  const drive = await klienDrive();
  const kondisi = await cek(drive, row);
  if (kondisi === null) return true;
  if (kondisi !== "NAMA_BERUBAH") return false;
  await drive(alamatFileDrive(row.driveFileId), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: row.id }),
  });
  return true;
}

export type StatusSinkronDrive = Awaited<ReturnType<typeof cekSinkronDrive>>;
