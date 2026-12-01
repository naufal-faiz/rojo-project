"use server";

import { prisma } from "@/lib/prisma";
import { sesiAksi } from "@/lib/data/sesiAksi";
import type { HasilData } from "@/lib/data/pesertaInput";
import type { Hasil } from "@/lib/mock/types";

type Riwayat = { id: string; training: string; kelas: string; sesi: string[]; hasil: Hasil | null };

export async function riwayatPesertaAction(id: string): Promise<HasilData<Riwayat[]>> {
  if (!(await sesiAksi("kelola_peserta"))) return { sukses: false, kode: "SESI_HABIS" };
  try {
    const rows = await prisma.pesertaPelaksanaan.findMany({
      where: {
        pesertaId: id,
        deletedAt: null,
        peserta: { deletedAt: null },
        pelaksanaan: { deletedAt: null, kelas: { deletedAt: null, training: { deletedAt: null } } },
      },
      select: {
        id: true,
        hasil: true,
        pelaksanaan: {
          select: {
            kelas: { select: { nama: true, training: { select: { nama: true } } } },
            sesi: { select: { tanggal: true }, orderBy: { tanggal: "asc" } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return {
      sukses: true,
      data: rows.flatMap((r) =>
        r.pelaksanaan
          ? [
              {
                id: r.id,
                hasil: r.hasil,
                training: r.pelaksanaan.kelas.training.nama,
                kelas: r.pelaksanaan.kelas.nama,
                sesi: r.pelaksanaan.sesi.map((s) => s.tanggal.toISOString().slice(0, 10)),
              },
            ]
          : [],
      ),
    };
  } catch {
    return { sukses: false, kode: "PESERTA_GAGAL_DISIMPAN" };
  }
}
