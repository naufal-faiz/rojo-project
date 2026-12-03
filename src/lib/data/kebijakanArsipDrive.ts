import type { Prisma } from "@/lib/generated/prisma/client";

export function filterDokumenKedaluwarsa(batas: Date): Prisma.DokumenWhereInput {
  const pesertaTidakTerpakai: Prisma.PesertaWhereInput = {
    deletedAt: { lte: batas },
    pendaftaran: {
      none: {
        OR: [
          { deletedAt: null },
          { pelaksanaanId: { not: null } },
          { statusPendaftaran: "DIPAKAI" },
          { hasil: { not: null } },
        ],
      },
    },
  };
  const arsipBiasa: Prisma.DokumenWhereInput = {
    status: "ARSIP",
    pending: false,
    archivedAt: { lte: batas },
    OR: [
      { peserta: { is: { deletedAt: null } } },
      { pendaftaran: { peserta: { deletedAt: null } } },
    ],
  };
  return {
    deletedAt: null,
    OR: [
      arsipBiasa,
      {
        AND: [
          {
            OR: [
              { status: { in: ["AKTIF", "PENDING"] } },
              { status: "ARSIP", pending: false, archivedAt: { lte: batas } },
            ],
          },
          {
            OR: [
              { peserta: { is: pesertaTidakTerpakai } },
              { pendaftaran: { peserta: pesertaTidakTerpakai } },
            ],
          },
        ],
      },
    ],
  };
}
