import { prisma } from "@/lib/prisma";
import { otorisasiAksi } from "@/lib/data/sesiAksi";
import { idValid } from "@/lib/data/dokumenInput";
import { bacaNotifikasiAktivitas } from "@/lib/data/bacaNotifikasiAktivitas";

const headers = { "Cache-Control": "private, no-store" };
const tolak = (kode: string, status: number) =>
  Response.json({ sukses: false, kode }, { status, headers });

export async function GET() {
  const akses = await otorisasiAksi("akses_dashboard");
  if (!akses.user) return tolak(akses.kode, akses.kode === "SESI_HABIS" ? 401 : 403);
  try {
    const data = await bacaNotifikasiAktivitas(akses.user.id);
    return Response.json({ sukses: true, data }, { headers });
  } catch {
    return tolak("NOTIFIKASI_GAGAL_DIMUAT", 500);
  }
}

export async function PATCH(request: Request) {
  const akses = await otorisasiAksi("akses_dashboard");
  if (!akses.user) return tolak(akses.kode, akses.kode === "SESI_HABIS" ? 401 : 403);
  const input: unknown = await request.json().catch(() => null);
  const id = input && typeof input === "object" && "id" in input ? input.id : null;
  const semua = input && typeof input === "object" && "semua" in input && input.semua === true;
  if (!semua && !idValid(id)) return tolak("DATA_BERUBAH", 400);
  try {
    const where = {
      ...(idValid(id) && !semua ? { notifikasiId: id } : {}),
      penggunaId: akses.user.id,
    };
    const berubah = await prisma.notifikasiPenerima.updateMany({
      where: { ...where, dibacaAt: null },
      data: { dibacaAt: new Date() },
    });
    if (
      !semua &&
      !berubah.count &&
      !(await prisma.notifikasiPenerima.findFirst({ where, select: { penggunaId: true } }))
    ) {
      return tolak("DATA_BERUBAH", 404);
    }
    return Response.json({ sukses: true }, { headers });
  } catch {
    return tolak("NOTIFIKASI_GAGAL_DISIMPAN", 500);
  }
}
