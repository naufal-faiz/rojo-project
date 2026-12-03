import { prisma } from "@/lib/prisma";
import type { Role } from "./izin";

export function bacaTindakLanjutDashboard(role: Role) {
  return prisma.pesertaPelaksanaan.findMany({
    where: {
      deletedAt: null,
      pelaksanaanId: null,
      statusPendaftaran: role === "marketing" ? "DIKEMBALIKAN" : "SIAP",
      peserta: { deletedAt: null },
    },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    take: 5,
    select: {
      id: true,
      catatanKembali: true,
      peserta: { select: { nama: true } },
    },
  });
}
