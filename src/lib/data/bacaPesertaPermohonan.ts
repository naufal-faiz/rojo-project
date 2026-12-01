import { prisma } from "@/lib/prisma";
import { pendaftaranInclude, petakanPeserta } from "./bacaPeserta";

export async function bacaPesertaPermohonan(id: string, dibatalkan: boolean) {
  if (dibatalkan) return { peserta: [], antrean: [] };
  const [rows, kandidat] = await Promise.all([
    prisma.pesertaPelaksanaan.findMany({
      where: {
        pelaksanaanId: id,
        deletedAt: null,
        statusPendaftaran: "DIPAKAI",
        peserta: { deletedAt: null },
      },
      include: pendaftaranInclude,
      orderBy: [{ peserta: { nama: "asc" } }, { id: "asc" }],
    }),
    prisma.pesertaPelaksanaan.findMany({
      where: {
        statusPendaftaran: "SIAP",
        pelaksanaanId: null,
        deletedAt: null,
        peserta: { deletedAt: null },
      },
      select: {
        id: true,
        peserta: { select: { nama: true, nik: true } },
        cabang: { select: { tipe: true, nama: true, perusahaan: { select: { nama: true } } } },
      },
      orderBy: [{ peserta: { nama: "asc" } }, { id: "asc" }],
    }),
  ]);
  return {
    peserta: rows.map((r) => petakanPeserta(r.peserta, r)),
    antrean: kandidat.map((r) => ({
      id: r.id,
      nama: r.peserta.nama,
      nik: r.peserta.nik,
      perusahaan: r.cabang?.perusahaan.nama ?? "",
      depot: r.cabang?.tipe === "HQ" ? "" : (r.cabang?.nama ?? ""),
    })),
  };
}

export type PesertaPermohonan = Awaited<ReturnType<typeof bacaPesertaPermohonan>>;
