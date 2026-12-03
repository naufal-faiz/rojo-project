"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { galatIzin } from "@/lib/data/sesiAksi";
import { bersihkanPeserta, type HasilData, type InputPeserta } from "@/lib/data/pesertaInput";
import { simpanPeserta } from "@/lib/data/simpanPeserta";
import { ubahStatusHapus } from "@/lib/data/statusHapus";
import { petakanPeserta, pesertaInclude } from "@/lib/data/bacaPeserta";
import type { Pendaftaran } from "@/lib/mock/types";
import { kunciPeserta } from "@/lib/data/kunciPeserta";
import { idValid } from "@/lib/data/dokumenInput";

export async function cariNikAction(nik: string): Promise<HasilData<Pendaftaran | null>> {
  const akses = await galatIzin("kelola_pendaftaran");
  if (akses) return { sukses: false, kode: akses };
  if (typeof nik !== "string" || !/^\d{16}$/.test(nik))
    return { sukses: false, kode: "NIK_TIDAK_VALID" };
  try {
    const peserta = await prisma.peserta.findFirst({
      where: { nik, deletedAt: null },
      include: pesertaInclude,
    });
    return { sukses: true, data: peserta ? petakanPeserta(peserta) : null };
  } catch {
    return { sukses: false, kode: "PESERTA_GAGAL_DISIMPAN" };
  }
}

export async function simpanPesertaAction(
  id: string | null,
  input: InputPeserta,
): Promise<HasilData> {
  const akses = await galatIzin("kelola_peserta");
  if (akses) return { sukses: false, kode: akses };
  try {
    const valid = bersihkanPeserta(input);
    if (typeof valid === "string") return { sukses: false, kode: valid };
    const peserta = await prisma.$transaction((tx) => simpanPeserta(tx, valid, id, false), {
      isolationLevel: "Serializable",
    });
    if (!peserta) return { sukses: false, kode: id ? "DATA_BERUBAH" : "NIK_TERDAFTAR" };
    revalidatePath("/master/peserta");
    revalidatePath("/pendaftaran");
    return { sukses: true, data: undefined };
  } catch (error) {
    const kode =
      error instanceof Error && "code" in error && error.code === "P2002"
        ? "NIK_TERDAFTAR"
        : "PESERTA_GAGAL_DISIMPAN";
    return { sukses: false, kode };
  }
}

export async function ubahPesertaAction(
  id: string,
  waktu?: string,
): Promise<HasilData<string | null>> {
  const akses = await galatIzin("kelola_peserta");
  if (akses) return { sukses: false, kode: akses };
  if (!idValid(id) || (waktu && !Number.isFinite(Date.parse(waktu)))) {
    return { sukses: false, kode: "DATA_BERUBAH" };
  }
  try {
    let tanggal: Date | null = null;
    const hasil = await ubahStatusHapus({
      mode: waktu ? "pulihkan" : "hapus",
      bolehUbah: async (tx) => {
        await kunciPeserta(tx, id);
        if (!waktu) return true;
        return Boolean(
          await tx.peserta.findFirst({
            where: {
              id,
              OR: [
                { cabangId: null },
                { cabang: { deletedAt: null, perusahaan: { deletedAt: null } } },
              ],
            },
          }),
        );
      },
      ubah: (tx, deletedAt) => {
        tanggal = deletedAt;
        return tx.peserta.updateMany({
          where: { id, deletedAt: waktu ? new Date(waktu) : null },
          data: { deletedAt },
        });
      },
    });
    if (!hasil.sukses) return hasil;
    revalidatePath("/master/peserta");
    revalidatePath("/pendaftaran");
    revalidatePath("/antrean");
    revalidatePath("/permohonan");
    revalidatePath("/master/riwayat-kegiatan");
    revalidatePath("/");
    return { sukses: true, data: (tanggal as Date | null)?.toISOString() ?? null };
  } catch {
    return { sukses: false, kode: "PESERTA_GAGAL_DISIMPAN" };
  }
}
