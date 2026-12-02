import type { Prisma } from "@/lib/generated/prisma/client";

export function hariJakarta() {
  return new Date(new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
}

export function permohonanSelesai(): Prisma.PelaksanaanWhereInput {
  return {
    deletedAt: null,
    status: "AKTIF",
    sesi: { some: {}, every: { tanggal: { lt: hariJakarta() } } },
  };
}

export function filterRiwayat(): Prisma.PelaksanaanWhereInput {
  return { OR: [{ status: "DIBATALKAN" }, permohonanSelesai()] };
}
