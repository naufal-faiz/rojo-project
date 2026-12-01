import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { formatSesi } from "@/lib/mock/sesi";
import { dokumenAktif, gunakanDokumen } from "./bacaPeserta";
import type { TargetZip } from "./zipTypes";

const dokumen = {
  where: dokumenAktif,
  orderBy: [{ createdAt: "desc" as const }, { id: "asc" as const }],
  select: {
    jenis: true,
    driveFileId: true,
    ukuran: true,
    checksumMd5: true,
    mime: true,
    createdAt: true,
  },
};
const daftar = {
  id: true,
  peserta: { select: { nama: true, dokumen } },
  dokumen,
};
const tipeNama: Record<string, string> = {
  KTP: "KTP",
  IJAZAH: "Ijazah",
  PAS_FOTO: "Pas Foto",
  SURAT_KERJA: "Surat Kerja",
  PAKTA_INTEGRITAS: "Pakta Integritas",
};
const ekstensi: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
};

function namaAman(nama: string) {
  return (
    nama
      .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
      .trim()
      .replace(/^[.]+|[. ]+$/g, "")
      .slice(0, 95) || "Dokumen"
  );
}

export async function manifestZip({ tipe, targetId }: TargetZip) {
  const aktif = { deletedAt: null, peserta: { deletedAt: null } };
  const satu =
    tipe === "PESERTA"
      ? await prisma.pesertaPelaksanaan.findFirst({
          where: { id: targetId, ...aktif },
          select: daftar,
        })
      : null;
  const permohonan =
    tipe === "PERMOHONAN"
      ? await prisma.pelaksanaan.findFirst({
          where: { id: targetId, deletedAt: null, status: { not: "DIBATALKAN" } },
          select: {
            kelas: { select: { training: { select: { nama: true } } } },
            sesi: { select: { tanggal: true } },
            peserta: {
              where: { ...aktif, statusPendaftaran: "DIPAKAI" },
              select: daftar,
              orderBy: [{ peserta: { nama: "asc" } }, { id: "asc" }],
            },
          },
        })
      : null;
  if (!satu && !permohonan) return null;
  const rows = satu ? [satu] : permohonan!.peserta;
  const nama = satu
    ? satu.peserta.nama
    : `${permohonan!.kelas.training.nama}, ${formatSesi(
        permohonan!.sesi.map(({ tanggal }) => tanggal.toISOString().slice(0, 10)),
      )}`;
  const files = rows.flatMap((r, index) => {
    const sumber = [...r.peserta.dokumen, ...r.dokumen].filter((d) => gunakanDokumen(d));
    const folder = satu ? "" : `${index + 1}. ${namaAman(r.peserta.nama)}/`;
    return Object.entries(tipeNama).flatMap(([jenis, label]) => {
      const file = sumber.find((d) => d.jenis === jenis && ekstensi[d.mime]);
      return file ? [{ ...file, entry: `${folder}${label}.${ekstensi[file.mime]}` }] : [];
    });
  });
  if (!rows.length || files.length !== rows.length * Object.keys(tipeNama).length) return null;
  const namaFile = namaAman(nama) + ".zip";
  const fingerprint = createHash("sha256")
    .update(JSON.stringify({ tipe, targetId, namaFile, files }))
    .digest("hex");
  return { files, fingerprint, namaFile };
}

export type ManifestZip = NonNullable<Awaited<ReturnType<typeof manifestZip>>>;
