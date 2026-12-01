import type { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { PAGE_LIMIT } from "@/lib/mock/constants";
import type { DaftarPelatihan } from "./pelatihanTypes";

export async function bacaPelatihan(
  query: string,
  requestedPage: number,
): Promise<DaftarPelatihan> {
  const contains = { contains: query.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" as const };
  const where: Prisma.TrainingWhereInput = { deletedAt: null };
  if (query) {
    where.OR = [{ nama: contains }, { kelas: { some: { deletedAt: null, nama: contains } } }];
  }

  return prisma.$transaction(
    async (tx) => {
      const totalItems = await tx.training.count({ where });
      const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_LIMIT));
      const page = Math.max(1, Math.min(requestedPage, totalPages));
      const rows = await tx.training.findMany({
        where,
        orderBy: [{ nama: "asc" }, { id: "asc" }],
        skip: (page - 1) * PAGE_LIMIT,
        take: PAGE_LIMIT,
        select: {
          id: true,
          nama: true,
          updatedAt: true,
          kelas: {
            where: { deletedAt: null },
            orderBy: { nama: "asc" },
            select: { id: true, nama: true, trainingId: true },
          },
        },
      });
      return {
        rows: rows.map(({ updatedAt, ...row }) => ({ ...row, versi: updatedAt.toISOString() })),
        totalItems,
        totalPages,
        page,
        query,
      };
    },
    { isolationLevel: "RepeatableRead" },
  );
}
