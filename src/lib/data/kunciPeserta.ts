import type { Prisma } from "@/lib/generated/prisma/client";

export async function kunciPeserta(tx: Prisma.TransactionClient, pesertaId: string) {
  await tx.$queryRaw`SELECT 1 AS terkunci FROM pg_advisory_xact_lock(hashtextextended(${pesertaId}, 0))`;
}
