import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { Dok } from "@/lib/mock/types";
import type { HasilData } from "./pesertaInput";
import { jenisDrive, type JenisUnggahan } from "./dokumenInput";
import { permohonanSelesai } from "./filterJadwal";
import { arsipkanDrive, unggahDrive } from "./driveDokumen";
import { folderPeserta, folderSertifikat } from "./folderPesertaDrive";
import { klienDrive } from "./googleDrive";
import { kunciPeserta } from "./kunciPeserta";

type Tx = Prisma.TransactionClient;
export const transaksi = { timeout: 80000, maxWait: 10000 };

export async function target(tx: Tx, pendaftaranId: string, jenis: JenisUnggahan, kunci = true) {
  const awal = await tx.pesertaPelaksanaan.findUnique({
    where: { id: pendaftaranId },
    select: { pesertaId: true },
  });
  if (!awal) return null;
  if (kunci) await kunciPeserta(tx, awal.pesertaId);
  const p = await tx.pesertaPelaksanaan.findFirst({
    where: {
      id: pendaftaranId,
      deletedAt: null,
      ...(jenis === "SERTIFIKAT"
        ? { statusPendaftaran: "DIPAKAI", pelaksanaan: permohonanSelesai() }
        : { pelaksanaanId: null, statusPendaftaran: { not: "DIPAKAI" } }),
      peserta: { deletedAt: null },
    },
    include: { peserta: true },
  });
  if (!p) return null;
  const pemilik =
    jenis === "PAKTA" || jenis === "SERTIFIKAT" ? { pendaftaranId } : { pesertaId: p.pesertaId };
  return { p, pemilik, where: { ...pemilik, jenis: jenisDrive[jenis], deletedAt: null } };
}

export type DokTerunggah = { dok: Dok; pending: boolean };
type Unggahan = {
  id: string;
  pendaftaranId: string;
  jenis: JenisUnggahan;
  file: File;
  bytes: ArrayBuffer;
  signal: AbortSignal;
};

export function hasilDok(row: {
  id: string;
  namaFile: string;
  mime: string;
  status: string;
}): DokTerunggah {
  return {
    dok: { id: row.id, nama: row.namaFile, mime: row.mime, url: `/api/dokumen/${row.id}` },
    pending: row.status === "PENDING",
  };
}

async function siapkanFolder(input: Unggahan, drive: Awaited<ReturnType<typeof klienDrive>>) {
  return prisma.$transaction(async (tx) => {
    const t = await target(tx, input.pendaftaranId, input.jenis);
    if (!t) return null;
    const { id, driveFolderId } = t.p.peserta;
    const folder = await folderPeserta(tx, drive, id, driveFolderId);
    if (!driveFolderId) {
      await tx.peserta.update({ where: { id }, data: { driveFolderId: folder } });
    }
    const tujuan = input.jenis === "SERTIFIKAT" ? await folderSertifikat(drive, folder) : folder;
    return { folder: tujuan, pemilik: t.pemilik.pendaftaranId ?? id };
  }, transaksi);
}

export async function simpanUnggahan(input: Unggahan): Promise<HasilData<DokTerunggah>> {
  const { id, pendaftaranId, jenis, file, bytes, signal } = input;
  const drive = await klienDrive(signal);
  const siap = await siapkanFolder(input, drive);
  if (!siap) return { sukses: false, kode: "PENDAFTARAN_DIPAKAI" };

  return prisma.$transaction(async (tx): Promise<HasilData<DokTerunggah>> => {
    await kunciPeserta(tx, `unggahan:${siap.pemilik}:${jenis}`);
    const awal = await target(tx, pendaftaranId, jenis, false);
    if (!awal) return { sukses: false, kode: "PENDAFTARAN_DIPAKAI" };
    const sama = await tx.dokumen.findFirst({
      where: { ...awal.where, id, status: { not: "ARSIP" } },
    });
    if (sama) return { sukses: true, data: hasilDok(sama) };
    if (await tx.dokumen.findFirst({ where: { ...awal.where, status: "PENDING" } })) {
      return { sukses: false, kode: "DOKUMEN_MENUNGGU" };
    }

    const metadata = await unggahDrive(drive, siap.folder, id, file.type, bytes);
    const t = await target(tx, pendaftaranId, jenis);
    if (!t) {
      await arsipkanDrive(drive, metadata.driveFileId);
      return { sukses: false, kode: "PENDAFTARAN_DIPAKAI" };
    }
    const lama = await tx.dokumen.findFirst({
      where: { ...t.where, status: "AKTIF" },
      orderBy: { createdAt: "desc" },
    });
    const row = await tx.dokumen.create({
      data: {
        ...t.pemilik,
        ...metadata,
        id,
        jenis: jenisDrive[jenis],
        namaFile: file.name.slice(0, 255),
        mime: file.type,
        ukuran: file.size,
        status: lama ? "PENDING" : "AKTIF",
        pending: Boolean(lama),
        menggantikanId: lama?.id,
      },
    });
    return { sukses: true, data: hasilDok(row) };
  }, transaksi);
}
