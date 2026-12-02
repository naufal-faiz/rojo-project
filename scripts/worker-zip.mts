import { setTimeout as jeda } from "node:timers/promises";
import { prisma } from "../src/lib/prisma";
import { ambilJobZip, bersihkanJobZip } from "../src/lib/data/workerZipQueue";
import { prosesZip } from "../src/lib/data/prosesZip";
import { r2Zip } from "../src/lib/data/r2Zip";

const selesai = new AbortController();
for (const sinyal of ["SIGTERM", "SIGINT"] as const) {
  process.once(sinyal, () => selesai.abort());
}

async function mulaiWorker() {
  const wajib = [
    "DATABASE_URL",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "GOOGLE_REFRESH_TOKEN",
    "R2_ACCOUNT_ID",
    "R2_ZIP_BUCKET",
    "R2_ACCESS_KEY_ID",
    "R2_SECRET_ACCESS_KEY",
  ];
  const kosong = wajib.filter((nama) => !process.env[nama]?.trim());
  if (kosong.length) {
    console.error("Variabel Railway belum diisi:", kosong.join(", "));
    return false;
  }
  if (!/^[a-f0-9]{32}$/i.test(process.env.R2_ACCOUNT_ID ?? "")) {
    console.error("R2_ACCOUNT_ID harus berupa 32 karakter heksadesimal dari Cloudflare.");
    return false;
  }
  try {
    r2Zip().client.destroy();
  } catch {
    console.error("Worker ZIP gagal menyiapkan klien R2.");
    return false;
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    const kode = error instanceof Error && "code" in error ? error.code : undefined;
    const dikenal = ["P1000", "P1001", "P1002", "P1011", "P1013"];
    const detail = typeof kode === "string" && dikenal.includes(kode) ? ` (${kode})` : "";
    console.error(`Worker ZIP gagal terhubung ke Supabase melalui DATABASE_URL${detail}.`);
    return false;
  }
  return true;
}

async function jalan() {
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
  if (await mulaiWorker()) await jalan();
  else process.exitCode = 1;
} catch {
  console.error("Worker ZIP tidak dapat dimulai. Periksa konfigurasi dan koneksi.");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
