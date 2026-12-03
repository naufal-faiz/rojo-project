import { prisma } from "@/lib/prisma";
import { gunakanDokumen, pendaftaranInclude, petakanPeserta } from "./bacaPeserta";
import type { HasilData } from "./pesertaInput";
import { kunciPeserta } from "./kunciPeserta";
import { catatNotifikasi } from "./catatNotifikasi";

export async function kelolaStatusPendaftaran(
  id: string,
  aksi: "lengkap" | "hapus" | "pulihkan",
  aktorId: string,
  waktu?: string,
) {
  return prisma.$transaction(async (tx): Promise<HasilData<string | null>> => {
    const awal = await tx.pesertaPelaksanaan.findUnique({
      where: { id },
      select: { pesertaId: true },
    });
    if (!awal) return { sukses: false, kode: "DATA_BERUBAH" };
    await kunciPeserta(tx, awal.pesertaId);
    const r = await tx.pesertaPelaksanaan.findUnique({
      where: { id },
      include: pendaftaranInclude,
    });
    if (!r) return { sukses: false, kode: "DATA_BERUBAH" };
    if (r.peserta.deletedAt || r.cabang?.deletedAt || r.cabang?.perusahaan.deletedAt) {
      return { sukses: false, kode: "INDUK_TIDAK_AKTIF" };
    }
    if (r.pelaksanaanId || r.statusPendaftaran === "DIPAKAI") {
      return { sukses: false, kode: "PENDAFTARAN_DIPAKAI" };
    }
    if (aksi === "pulihkan") {
      if (!waktu || r.deletedAt?.toISOString() !== waktu)
        return { sukses: false, kode: "DATA_BERUBAH" };
      await tx.pesertaPelaksanaan.update({ where: { id }, data: { deletedAt: null } });
      return { sukses: true, data: null };
    }
    if (r.deletedAt) return { sukses: false, kode: "DATA_BERUBAH" };
    if (aksi === "hapus") {
      if (
        await tx.dokumen.count({
          where: { pendaftaranId: id, deletedAt: null, status: { not: "ARSIP" } },
        })
      ) {
        return { sukses: false, kode: "TURUNAN_AKTIF" };
      }
      const tanggal = new Date();
      await tx.pesertaPelaksanaan.update({ where: { id }, data: { deletedAt: tanggal } });
      return { sukses: true, data: tanggal.toISOString() };
    }
    if (r.statusPendaftaran !== "DRAFT" && r.statusPendaftaran !== "DIKEMBALIKAN") {
      return { sukses: false, kode: "DATA_BERUBAH" };
    }
    const antre = await tx.pesertaPelaksanaan.findFirst({
      where: {
        pesertaId: r.pesertaId,
        statusPendaftaran: "SIAP",
        pelaksanaanId: null,
        deletedAt: null,
      },
      select: { id: true },
    });
    if (antre) return { sukses: false, kode: "NIK_DI_ANTREAN" };
    if (
      await tx.dokumen.count({
        where: {
          OR: [{ pendaftaranId: id }, { pesertaId: r.pesertaId }],
          deletedAt: null,
          status: "PENDING",
        },
      })
    )
      return { sukses: false, kode: "DOKUMEN_MENUNGGU" };
    const { dok } = petakanPeserta(r.peserta, r);
    if (
      Object.keys(dok).length !== 5 ||
      !r.dokumen.some((d) => d.jenis === "PAKTA_INTEGRITAS" && gunakanDokumen(d))
    )
      return { sukses: false, kode: "DOKUMEN_BELUM_LENGKAP" };
    await tx.pesertaPelaksanaan.update({
      where: { id },
      data: { statusPendaftaran: "SIAP", catatanKembali: null },
    });
    await catatNotifikasi(tx, {
      aktorId,
      pendaftaranId: id,
      jenis: r.statusPendaftaran === "DRAFT" ? "MASUK_ANTREAN" : "DIKIRIM_ULANG",
    });
    return { sukses: true, data: null };
  });
}
