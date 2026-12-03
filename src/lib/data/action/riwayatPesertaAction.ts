"use server";

import { prisma } from "@/lib/prisma";
import { sesiAksi } from "@/lib/data/sesiAksi";
import type { HasilData } from "@/lib/data/pesertaInput";
import type { Dok, Hasil } from "@/lib/mock/types";
import { permohonanSelesai } from "@/lib/data/filterJadwal";
import { idValid } from "@/lib/data/dokumenInput";
import { hasilDok } from "@/lib/data/kelolaDokumen";

type Riwayat = {
  id: string;
  training: string;
  kelas: string;
  sesi: string[];
  hasil: Hasil | null;
  sertifikat: Dok | null;
};

export async function riwayatPesertaAction(id: string): Promise<HasilData<Riwayat[]>> {
  if (!(await sesiAksi("kelola_peserta"))) return { sukses: false, kode: "SESI_HABIS" };
  if (!idValid(id)) return { sukses: false, kode: "DATA_BERUBAH" };
  const bolehLihatSertifikat = await sesiAksi("kelola_permohonan");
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
        dokumen: {
          where: {
            jenis: "SERTIFIKAT",
            deletedAt: null,
            status: "AKTIF",
            pending: false,
            pendaftaran: { hasil: "LULUS", pelaksanaan: permohonanSelesai() },
          },
          orderBy: [{ createdAt: "desc" }, { id: "asc" }],
          take: 1,
          select: { id: true, namaFile: true, mime: true, status: true },
        },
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
                sertifikat:
                  bolehLihatSertifikat && r.dokumen[0] ? hasilDok(r.dokumen[0]).dok : null,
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
