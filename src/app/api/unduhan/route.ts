import { prisma } from "@/lib/prisma";
import { penggunaAksi } from "@/lib/data/sesiAksi";
import { bolehMelakukan } from "@/lib/data/izin";
import { idValid } from "@/lib/data/dokumenInput";
import { buatTugasZip, ringkasZip } from "@/lib/data/tugasZip";
import type { KodeGalat } from "@/lib/data/galat";

const tolak = (kode: KodeGalat, status: number) =>
  Response.json({ sukses: false, kode }, { status });

export async function GET() {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) return tolak("SESI_HABIS", 401);
  if (!bolehMelakukan(user, "kelola_unduhan")) return tolak("AKSES_DITOLAK", 403);
  try {
    const where = { dibuatOleh: user.id };
    const orderBy = { createdAt: "desc" } as const;
    const [aktif, riwayat] = await Promise.all([
      prisma.tugasUnduh.findMany({
        where: { ...where, status: { in: ["ANTRE", "BERJALAN"] } },
        orderBy,
      }),
      prisma.tugasUnduh.findMany({
        where: { ...where, status: { notIn: ["ANTRE", "BERJALAN"] } },
        orderBy,
        take: 10,
      }),
    ]);
    return Response.json({ sukses: true, data: [...aktif, ...riwayat].map(ringkasZip) });
  } catch {
    return tolak("ZIP_GAGAL", 500);
  }
}

export async function POST(request: Request) {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) return tolak("SESI_HABIS", 401);
  if (!bolehMelakukan(user, "kelola_unduhan")) return tolak("AKSES_DITOLAK", 403);
  try {
    const input = await request.json();
    const tipe = input?.tipe;
    const targetId = input?.targetId;
    if ((tipe !== "PESERTA" && tipe !== "PERMOHONAN") || !idValid(targetId)) {
      return tolak("ZIP_TARGET_TIDAK_VALID", 400);
    }
    const data = await buatTugasZip({ tipe, targetId }, user.id);
    if (!data) return tolak("ZIP_TARGET_TIDAK_VALID", 404);
    return Response.json({ sukses: true, data }, { status: 202 });
  } catch {
    return tolak("ZIP_GAGAL", 500);
  }
}
