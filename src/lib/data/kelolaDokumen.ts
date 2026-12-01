import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { Jenis, Dok } from "@/lib/mock/types";
import type { HasilData } from "./pesertaInput";
import { jenisDrive } from "./dokumenInput";
import { folderPeserta, unggahDrive } from "./driveDokumen";
import { klienDrive } from "./googleDrive";
import { kunciPeserta } from "./kunciPeserta";

type Tx = Prisma.TransactionClient;
export const transaksi = { timeout: 80000, maxWait: 10000 };

export async function target(tx: Tx, pendaftaranId: string, jenis: Jenis) {
  const awal = await tx.pesertaPelaksanaan.findUnique({
    where: { id: pendaftaranId },
    select: { pesertaId: true },
  });
  if (!awal) return null;
  await kunciPeserta(tx, awal.pesertaId);
  const p = await tx.pesertaPelaksanaan.findFirst({
    where: {
      id: pendaftaranId,
      deletedAt: null,
      pelaksanaanId: null,
      statusPendaftaran: { not: "DIPAKAI" },
      peserta: { deletedAt: null },
    },
    include: { peserta: true },
  });
  if (!p) return null;
  const pemilik = jenis === "PAKTA" ? { pendaftaranId } : { pesertaId: p.pesertaId };
  return { p, pemilik, where: { ...pemilik, jenis: jenisDrive[jenis], deletedAt: null } };
}

export type DokTerunggah = { dok: Dok; pending: boolean };
type Unggahan = {
  id: string;
  pendaftaranId: string;
  jenis: Jenis;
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

export async function simpanUnggahan(input: Unggahan): Promise<HasilData<DokTerunggah>> {
  return prisma.$transaction(async (tx): Promise<HasilData<DokTerunggah>> => {
    const { id, pendaftaranId, jenis, file, bytes, signal } = input;
    const t = await target(tx, pendaftaranId, jenis);
    if (!t) return { sukses: false, kode: "PENDAFTARAN_DIPAKAI" };
    const sama = await tx.dokumen.findFirst({
      where: { ...t.where, id, status: { not: "ARSIP" } },
    });
    if (sama) return { sukses: true, data: hasilDok(sama) };
    const ada = await tx.dokumen.findMany({
      where: { ...t.where, status: { in: ["AKTIF", "PENDING"] } },
      orderBy: { createdAt: "desc" },
    });
    if (ada.some((d) => d.status === "PENDING")) return { sukses: false, kode: "DOKUMEN_MENUNGGU" };
    const lama = ada.find((d) => d.status === "AKTIF");
    const drive = await klienDrive(signal);
    const folder = t.p.peserta.driveFolderId ?? (await folderPeserta(drive, t.p.pesertaId));
    if (!t.p.peserta.driveFolderId) {
      await tx.peserta.update({ where: { id: t.p.pesertaId }, data: { driveFolderId: folder } });
    }
    const metadata = await unggahDrive(drive, folder, id, file.type, bytes);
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
