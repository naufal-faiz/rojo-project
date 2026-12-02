import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { Permohonan } from "@/lib/mock/types";
import { PAGE_LIMIT } from "@/lib/mock/constants";
import { idValid } from "./dokumenInput";
import type { ParamsPeserta } from "./daftarPeserta";
import { filterRiwayat } from "./filterJadwal";

const relasi = {
  kelas: { include: { training: true } },
  sesi: { orderBy: { tanggal: "asc" } },
  _count: { select: { peserta: { where: { deletedAt: null, peserta: { deletedAt: null } } } } },
} satisfies Prisma.PelaksanaanInclude;

export type BarisPermohonan = Permohonan & { trainingId: string; kelasId: string; jumlah: number };
type Data = Prisma.PelaksanaanGetPayload<{ include: typeof relasi }>;
export type OpsiPelatihan = Awaited<ReturnType<typeof opsiPelatihan>>;

function petakan(p: Data): BarisPermohonan {
  return {
    id: p.id,
    no: p.noPermohonan ?? "",
    training: p.kelas.training.nama,
    kelas: p.kelas.nama,
    trainingId: p.kelas.trainingId,
    kelasId: p.kelasId,
    jenis: p.jenisKegiatan,
    tipe: p.tipePelaksanaan,
    lokasi: p.lokasi ?? "",
    penyelenggara: p.penyelenggara,
    sertifikasi: p.jenisSertifikasi,
    status: p.status,
    catatan: p.catatan ?? "",
    jumlah: p._count.peserta,
    sesi: p.sesi.map((s) => s.tanggal.toISOString().slice(0, 10)),
  };
}

export async function opsiPelatihan() {
  const training = await prisma.training.findMany({
    where: { deletedAt: null },
    orderBy: [{ nama: "asc" }, { id: "asc" }],
    select: {
      id: true,
      nama: true,
      kelas: {
        where: { deletedAt: null },
        orderBy: { nama: "asc" },
        select: { id: true, nama: true, trainingId: true },
      },
    },
  });
  return {
    training: training.map(({ id, nama }) => ({ id, nama })),
    kelasList: training.flatMap((t) => t.kelas),
  };
}

export async function bacaPermohonan(
  params: ParamsPeserta & { kelola?: unknown },
  cakupan: "semua" | "riwayat" = "semua",
) {
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const angka = typeof params.page === "string" ? Number(params.page) : 1;
  const cari = { contains: query.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" as const };
  const where: Prisma.PelaksanaanWhereInput = {
    deletedAt: null,
    AND: cakupan === "riwayat" ? [filterRiwayat()] : undefined,
    ...(query
      ? {
          OR: [
            { noPermohonan: cari },
            { lokasi: cari },
            { kelas: { nama: cari } },
            { kelas: { training: { nama: cari } } },
          ],
        }
      : {}),
  };
  return prisma.$transaction(
    async (tx) => {
      const totalItems = await tx.pelaksanaan.count({ where });
      const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_LIMIT));
      const page = Math.max(1, Math.min(Number.isSafeInteger(angka) ? angka : 1, totalPages));
      const rows = await tx.pelaksanaan.findMany({
        where,
        include: relasi,
        take: PAGE_LIMIT,
        skip: (page - 1) * PAGE_LIMIT,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      });
      const aktif = idValid(params.kelola)
        ? await tx.pelaksanaan.findFirst({
            where: { id: params.kelola, deletedAt: null, AND: where.AND },
            include: relasi,
          })
        : null;
      return {
        rows: rows.map(petakan),
        aktif: aktif ? petakan(aktif) : null,
        totalItems,
        totalPages,
        page,
        query,
      };
    },
    { isolationLevel: "RepeatableRead" },
  );
}

export type DaftarPermohonan = Awaited<ReturnType<typeof bacaPermohonan>>;
