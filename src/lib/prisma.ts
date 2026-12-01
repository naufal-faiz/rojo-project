// NOTE: Jalankan `npx prisma generate` untuk men-generate client ke folder ./generated/prisma
import { PrismaClient } from "./generated/prisma/client";
import { PrismaPgBerurutan } from "./prismaPgBerurutan";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPgBerurutan({ connectionString: process.env.DATABASE_URL }),
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
