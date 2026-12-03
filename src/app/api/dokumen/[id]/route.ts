import { sesiAksi } from "@/lib/data/sesiAksi";
import { prisma } from "@/lib/prisma";
import { idValid } from "@/lib/data/dokumenInput";
import { gunakanDokumen } from "@/lib/data/bacaPeserta";
import { klienDrive } from "@/lib/data/googleDrive";
import { permohonanSelesai } from "@/lib/data/filterJadwal";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await sesiAksi("akses_dashboard"))) return new Response(null, { status: 401 });
  const { id } = await context.params;
  if (!idValid(id)) return new Response(null, { status: 404 });
  try {
    const row = await prisma.dokumen.findFirst({
      where: {
        id,
        deletedAt: null,
        status: { in: ["AKTIF", "PENDING"] },
        OR: [
          {
            jenis: { not: "SERTIFIKAT" },
            OR: [
              { peserta: { deletedAt: null } },
              { pendaftaran: { deletedAt: null, peserta: { deletedAt: null } } },
            ],
          },
          {
            jenis: "SERTIFIKAT",
            pendaftaran: {
              deletedAt: null,
              peserta: { deletedAt: null },
              statusPendaftaran: "DIPAKAI",
              pelaksanaan: permohonanSelesai(),
            },
          },
        ],
      },
    });
    if (
      !row ||
      !gunakanDokumen(row) ||
      !["application/pdf", "image/png", "image/jpeg"].includes(row.mime)
    ) {
      return new Response(null, { status: 404 });
    }
    if (
      row.jenis === "SERTIFIKAT" &&
      row.status === "PENDING" &&
      !(await sesiAksi("kelola_permohonan"))
    ) {
      return new Response(null, { status: 403 });
    }
    const drive = await klienDrive(request.signal);
    const file = await drive(`/drive/v3/files/${encodeURIComponent(row.driveFileId)}?alt=media`);
    return new Response(file.body, {
      headers: {
        "Content-Type": row.mime,
        "Content-Disposition": "inline",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
