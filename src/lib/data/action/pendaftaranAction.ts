"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { galatIzin, otorisasiAksi } from "@/lib/data/sesiAksi";
import { bersihkanPeserta, type HasilData, type InputPeserta } from "@/lib/data/pesertaInput";
import { simpanPeserta } from "@/lib/data/simpanPeserta";
import { idValid } from "@/lib/data/dokumenInput";
import { kelolaStatusPendaftaran } from "@/lib/data/statusPendaftaran";
import type { KodeGalat } from "@/lib/data/galat";

export async function simpanPendaftaranAction(
  id: string | null,
  input: InputPeserta,
): Promise<HasilData<string>> {
  const akses = await galatIzin(id === null ? "kirim_pendaftaran" : "kelola_pendaftaran");
  if (akses) return { sukses: false, kode: akses };
  try {
    const valid = bersihkanPeserta(input);
    if (typeof valid === "string") return { sukses: false, kode: valid };
    if (id !== null && !idValid(id)) return { sukses: false, kode: "DATA_BERUBAH" };
    const hasil = await prisma.$transaction(
      async (tx): Promise<HasilData<string>> => {
        const pendaftaran = id
          ? await tx.pesertaPelaksanaan.findFirst({
              where: { id, deletedAt: null, peserta: { deletedAt: null } },
            })
          : null;
        if (id && !pendaftaran) return { sukses: false, kode: "DATA_BERUBAH" };
        if (pendaftaran?.pelaksanaanId || pendaftaran?.statusPendaftaran === "DIPAKAI") {
          return { sukses: false, kode: "PENDAFTARAN_DIPAKAI" };
        }
        if (
          !id &&
          (await tx.pesertaPelaksanaan.findFirst({
            where: {
              peserta: { nik: valid.nik },
              deletedAt: null,
              pelaksanaanId: null,
              statusPendaftaran: "SIAP",
            },
            select: { id: true },
          }))
        )
          return { sukses: false, kode: "NIK_DI_ANTREAN" };
        const peserta = await simpanPeserta(tx, valid, pendaftaran?.pesertaId ?? null, true);
        if (!peserta) return { sukses: false, kode: "NIK_TERDAFTAR" };
        const data = { pesertaId: peserta.id, cabangId: peserta.cabangId };
        const row = id
          ? await tx.pesertaPelaksanaan.update({ where: { id }, data })
          : await tx.pesertaPelaksanaan.create({ data });
        return { sukses: true, data: row.id };
      },
      { isolationLevel: "Serializable" },
    );
    if (hasil.sukses) {
      revalidatePath("/pendaftaran");
      revalidatePath("/master/peserta");
    }
    return hasil;
  } catch (error) {
    const kode: KodeGalat =
      error instanceof Error &&
      "code" in error &&
      (error.code === "P2034" || error.code === "P2002")
        ? "DATA_BERUBAH"
        : "PESERTA_GAGAL_DISIMPAN";
    return { sukses: false, kode };
  }
}

export async function statusPendaftaranAction(
  id: string,
  aksi: "lengkap" | "hapus" | "pulihkan",
  waktu?: string,
): Promise<HasilData<string | null>> {
  const akses = await otorisasiAksi(
    aksi === "lengkap" ? "kirim_pendaftaran" : "kelola_pendaftaran",
  );
  if (!akses.user) return { sukses: false, kode: akses.kode };
  if (!idValid(id) || !["lengkap", "hapus", "pulihkan"].includes(aksi)) {
    return { sukses: false, kode: "DATA_BERUBAH" };
  }
  try {
    const hasil = await kelolaStatusPendaftaran(id, aksi, akses.user.id, waktu);
    if (hasil.sukses) {
      revalidatePath("/pendaftaran");
      revalidatePath("/master/peserta");
      if (aksi === "lengkap") revalidatePath("/antrean");
    }
    return hasil;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002") {
      return { sukses: false, kode: "NIK_DI_ANTREAN" };
    }
    return { sukses: false, kode: "PESERTA_GAGAL_DISIMPAN" };
  }
}
