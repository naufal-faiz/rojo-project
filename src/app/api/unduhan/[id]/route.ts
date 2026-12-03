import { prisma } from "@/lib/prisma";
import { penggunaAksi } from "@/lib/data/sesiAksi";
import { bolehMelakukan } from "@/lib/data/izin";
import { idValid } from "@/lib/data/dokumenInput";
import { manifestZip } from "@/lib/data/manifestZip";
import { tautanZip } from "@/lib/data/r2Zip";
import type { KodeGalat } from "@/lib/data/galat";

type Context = { params: Promise<{ id: string }> };
const tolak = (kode: KodeGalat, status: number) =>
  Response.json({ sukses: false, kode }, { status });

export async function GET(_: Request, context: Context) {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) return tolak("SESI_HABIS", 401);
  if (!bolehMelakukan(user, "kelola_unduhan")) return tolak("AKSES_DITOLAK", 403);
  const { id } = await context.params;
  if (!idValid(id)) return tolak("ZIP_TIDAK_SIAP", 404);
  try {
    const row = await prisma.tugasUnduh.findFirst({
      where: { id, dibuatOleh: user.id, status: "SELESAI", kedaluwarsaAt: { gt: new Date() } },
    });
    if (!row?.pathHasil || !row.kedaluwarsaAt) return tolak("ZIP_TIDAK_SIAP", 404);
    const data = await manifestZip(row);
    if (!data || !row.pathHasil.startsWith(`zip/${data.fingerprint}/`)) {
      return tolak("ZIP_DOKUMEN_BERUBAH", 409);
    }
    const detik = Math.floor((row.kedaluwarsaAt.getTime() - Date.now()) / 1000);
    if (detik < 1) return tolak("ZIP_TIDAK_SIAP", 404);
    const url = await tautanZip(row.pathHasil, Math.min(60, detik));
    return Response.json(
      { sukses: true, data: url },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return tolak("ZIP_GAGAL", 500);
  }
}

export async function DELETE(_: Request, context: Context) {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) return tolak("SESI_HABIS", 401);
  if (!bolehMelakukan(user, "kelola_unduhan")) return tolak("AKSES_DITOLAK", 403);
  const { id } = await context.params;
  if (!idValid(id)) return tolak("ZIP_TIDAK_SIAP", 404);
  try {
    const hasil = await prisma.tugasUnduh.updateMany({
      where: { id, dibuatOleh: user.id, status: { in: ["ANTRE", "BERJALAN"] } },
      data: { status: "DIBATALKAN", tahap: "Dibatalkan", kedaluwarsaAt: new Date() },
    });
    if (!hasil.count) return tolak("ZIP_TIDAK_SIAP", 409);
    return Response.json({ sukses: true, data: null });
  } catch {
    return tolak("ZIP_GAGAL", 500);
  }
}
