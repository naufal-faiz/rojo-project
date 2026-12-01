import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import { kunciPeserta } from "./kunciPeserta";
import type { HasilData } from "./pesertaInput";
import { pendaftaranInclude, petakanPeserta } from "./bacaPeserta";

type Tx = Prisma.TransactionClient;
const siap = { deletedAt: null, statusPendaftaran: "SIAP", pelaksanaanId: null } as const;

async function kunciPermohonan(tx: Tx, id: string) {
  await tx.$queryRaw`SELECT 1 FROM pelaksanaan WHERE id = CAST(${id} AS uuid) FOR UPDATE`;
  return tx.pelaksanaan.findFirst({
    where: { id, deletedAt: null, status: { not: "DIBATALKAN" } },
    select: { id: true },
  });
}

export async function ubahPesertaPermohonan(
  id: string,
  aksi: "tambah" | "keluarkan" | "batal",
  ids: string[],
): Promise<HasilData> {
  return prisma.$transaction(async (tx): Promise<HasilData> => {
    if (!(await kunciPermohonan(tx, id))) return { sukses: false, kode: "PERMOHONAN_TIDAK_AKTIF" };
    const where: Prisma.PesertaPelaksanaanWhereInput =
      aksi === "tambah"
        ? { ...siap, id: { in: ids }, peserta: { deletedAt: null } }
        : {
            pelaksanaanId: id,
            deletedAt: null,
            statusPendaftaran: "DIPAKAI",
            ...(aksi === "keluarkan" ? { id: { in: ids } } : {}),
          };
    const awal = await tx.pesertaPelaksanaan.findMany({ where, select: { pesertaId: true } });
    for (const pesertaId of [...new Set(awal.map((r) => r.pesertaId))].sort()) {
      await kunciPeserta(tx, pesertaId);
    }
    const rows = await tx.pesertaPelaksanaan.findMany({
      where,
      select: { id: true, pesertaId: true },
    });
    if (aksi !== "batal" && rows.length !== ids.length) {
      return { sukses: false, kode: aksi === "tambah" ? "ANTREAN_BERUBAH" : "DATA_BERUBAH" };
    }
    if (aksi === "tambah") {
      const lengkap = await tx.pesertaPelaksanaan.findMany({
        where,
        include: pendaftaranInclude,
      });
      for (const r of lengkap) {
        const { dok, dokPending } = petakanPeserta(r.peserta, r);
        if (Object.keys(dokPending ?? {}).length)
          return { sukses: false, kode: "DOKUMEN_MENUNGGU" };
        if (Object.keys(dok).length !== 5) return { sukses: false, kode: "DOKUMEN_BELUM_LENGKAP" };
      }
    }
    if (
      aksi !== "tambah" &&
      (await tx.pesertaPelaksanaan.findFirst({
        where: { ...siap, pesertaId: { in: rows.map((r) => r.pesertaId) } },
        select: { id: true },
      }))
    )
      return { sukses: false, kode: "ANTREAN_SUDAH_ADA" };
    await tx.pesertaPelaksanaan.updateMany({
      where: { ...where, id: { in: rows.map((r) => r.id) } },
      data:
        aksi === "tambah"
          ? { pelaksanaanId: id, statusPendaftaran: "DIPAKAI" }
          : { pelaksanaanId: null, statusPendaftaran: "SIAP" },
    });
    if (aksi === "batal") {
      await tx.pelaksanaan.update({ where: { id }, data: { status: "DIBATALKAN" } });
    }
    return { sukses: true, data: undefined };
  });
}
