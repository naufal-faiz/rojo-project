import { prisma } from "@/lib/prisma";
import type { DaftarNotifikasiAktivitas } from "./notifikasiAktivitasTypes";

export async function bacaNotifikasiAktivitas(
  penggunaId: string,
): Promise<DaftarNotifikasiAktivitas> {
  const [rows, belumDibaca] = await prisma.$transaction(
    async (tx) => {
      const rows = await tx.notifikasiPenerima.findMany({
        where: { penggunaId },
        orderBy: [{ notifikasi: { createdAt: "desc" } }, { notifikasiId: "desc" }],
        take: 25,
        select: {
          dibacaAt: true,
          notifikasi: {
            select: {
              id: true,
              jenis: true,
              alasan: true,
              createdAt: true,
              pendaftaran: {
                select: {
                  id: true,
                  deletedAt: true,
                  pelaksanaanId: true,
                  statusPendaftaran: true,
                  peserta: { select: { nama: true, deletedAt: true } },
                },
              },
            },
          },
        },
      });
      const belum = await tx.notifikasiPenerima.count({ where: { penggunaId, dibacaAt: null } });
      return [rows, belum] as const;
    },
    { isolationLevel: "RepeatableRead" },
  );
  return {
    belumDibaca,
    daftar: rows.map(({ dibacaAt, notifikasi: n }) => {
      const p = n.pendaftaran;
      const tersedia = !p.deletedAt && !p.peserta.deletedAt;
      const kembali = n.jenis === "DIKEMBALIKAN";
      const tujuan = kembali ? "/pendaftaran" : "/antrean";
      const sesuai = p.statusPendaftaran === (kembali ? "DIKEMBALIKAN" : "SIAP");
      return {
        id: n.id,
        jenis: n.jenis,
        nama: tersedia ? p.peserta.nama : null,
        alasan: n.alasan,
        dibuat: n.createdAt.toISOString(),
        dibaca: Boolean(dibacaAt),
        href: tersedia && !p.pelaksanaanId && sesuai ? `${tujuan}?pendaftaran=${p.id}` : null,
      };
    }),
  };
}
