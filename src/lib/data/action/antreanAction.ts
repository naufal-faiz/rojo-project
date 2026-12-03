"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { galatIzin } from "@/lib/data/sesiAksi";
import { idValid } from "@/lib/data/dokumenInput";
import { kunciPeserta } from "@/lib/data/kunciPeserta";
import type { HasilData } from "@/lib/data/pesertaInput";

export async function kembalikanAntreanAction(id: string, catatan: string): Promise<HasilData> {
  const akses = await galatIzin("kelola_antrean");
  if (akses) return { sukses: false, kode: akses };
  if (!idValid(id)) return { sukses: false, kode: "ANTREAN_BERUBAH" };
  if (typeof catatan !== "string" || !catatan.trim()) {
    return { sukses: false, kode: "CATATAN_KEMBALI_WAJIB" };
  }
  try {
    const selesai = await prisma.$transaction(async (tx) => {
      const r = await tx.pesertaPelaksanaan.findUnique({
        where: { id },
        select: { pesertaId: true },
      });
      if (!r) return false;
      await kunciPeserta(tx, r.pesertaId);
      const hasil = await tx.pesertaPelaksanaan.updateMany({
        where: {
          id,
          statusPendaftaran: "SIAP",
          pelaksanaanId: null,
          deletedAt: null,
          peserta: { deletedAt: null },
        },
        data: { statusPendaftaran: "DIKEMBALIKAN", catatanKembali: catatan.trim() },
      });
      return hasil.count === 1;
    });
    if (!selesai) return { sukses: false, kode: "ANTREAN_BERUBAH" };
    for (const path of ["/antrean", "/pendaftaran", "/permohonan"]) revalidatePath(path);
    return { sukses: true, data: undefined };
  } catch {
    return { sukses: false, kode: "PERMOHONAN_GAGAL_DISIMPAN" };
  }
}
