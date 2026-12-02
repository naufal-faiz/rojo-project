import { prisma } from "../src/lib/prisma";
import { bersihkanArsipDrive } from "../src/lib/data/bersihkanArsipDrive";

try {
  const { terhapus, dilewati, gagal } = await bersihkanArsipDrive();
  console.log(`Arsip Drive: ${terhapus} dihapus, ${dilewati} dilewati, ${gagal} gagal.`);
  if (gagal) process.exitCode = 1;
} catch {
  console.error("Pembersihan arsip Drive gagal. Periksa konfigurasi dan koneksi.");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
