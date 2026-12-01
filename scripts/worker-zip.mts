import { setTimeout as jeda } from "node:timers/promises";
import { prisma } from "../src/lib/prisma";
import { ambilJobZip, bersihkanJobZip } from "../src/lib/data/workerZipQueue";
import { prosesZip } from "../src/lib/data/prosesZip";
import { r2Zip } from "../src/lib/data/r2Zip";

const selesai = new AbortController();
for (const sinyal of ["SIGTERM", "SIGINT"] as const) {
  process.once(sinyal, () => selesai.abort());
}

async function jalan() {
  if (
    !process.env.DATABASE_URL ||
    !process.env.GOOGLE_CLIENT_ID ||
    !process.env.GOOGLE_CLIENT_SECRET ||
    !process.env.GOOGLE_REFRESH_TOKEN
  ) {
    throw Error("Konfigurasi worker belum lengkap.");
  }
  r2Zip().client.destroy();
  await prisma.$queryRaw`SELECT 1`;
  console.log("Worker ZIP aktif.");
  let bersihkanPada = 0;
  let tunggu = 1000;
  while (!selesai.signal.aborted) {
    try {
      if (Date.now() >= bersihkanPada) {
        await bersihkanJobZip();
        bersihkanPada = Date.now() + 60000;
      }
      const job = await ambilJobZip();
      if (job) {
        tunggu = 1000;
        await prosesZip(job, selesai.signal);
        continue;
      }
      tunggu = Math.min(15000, tunggu * 2);
    } catch {
      bersihkanPada = Date.now() + 10000;
      tunggu = 5000;
      console.warn("Worker ZIP akan mencoba ulang proses antrean.");
    }
    await jeda(tunggu, undefined, { signal: selesai.signal }).catch(() => {});
  }
}

try {
  await jalan();
} catch {
  console.error("Worker ZIP tidak dapat dimulai. Periksa konfigurasi dan koneksi.");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
