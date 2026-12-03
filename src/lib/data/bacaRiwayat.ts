import { prisma } from "@/lib/prisma";
import { hasilDok } from "./kelolaDokumen";
import type { DaftarPermohonan } from "./bacaPermohonan";
import { permohonanSelesai } from "./filterJadwal";

export async function bacaRiwayatPeserta(daftar: DaftarPermohonan, tampilkanPengganti: boolean) {
  const ids = [...daftar.rows.map((p) => p.id), ...(daftar.aktif ? [daftar.aktif.id] : [])];
  const rows = await prisma.pesertaPelaksanaan.findMany({
    where: {
      deletedAt: null,
      statusPendaftaran: "DIPAKAI",
      peserta: { deletedAt: null },
      pelaksanaanId: { in: ids },
      pelaksanaan: permohonanSelesai(),
    },
    select: {
      id: true,
      pelaksanaanId: true,
      peserta: { select: { nama: true } },
      hasil: true,
      noRegistrasi: true,
      noSertifikat: true,
      noSkp: true,
      masaBerlaku: true,
      tanggalTerimaSertifikat: true,
      dokumen: {
        where: {
          jenis: "SERTIFIKAT",
          deletedAt: null,
          status: { in: tampilkanPengganti ? ["AKTIF", "PENDING"] : ["AKTIF"] },
        },
        select: { id: true, namaFile: true, mime: true, status: true },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: [{ peserta: { nama: "asc" } }, { id: "asc" }],
  });
  return rows.map(({ peserta, dokumen, masaBerlaku, tanggalTerimaSertifikat, ...row }) => {
    const aktif = dokumen.find((d) => d.status === "AKTIF");
    const pending = dokumen.find((d) => d.status === "PENDING");
    return {
      ...row,
      nama: peserta.nama,
      masaBerlaku: masaBerlaku?.toISOString().slice(0, 10),
      tanggalTerimaSertifikat: tanggalTerimaSertifikat?.toISOString().slice(0, 10),
      scan: aktif ? hasilDok(aktif).dok : undefined,
      pending: pending ? hasilDok(pending).dok : undefined,
    };
  });
}

export type PesertaRiwayat = Awaited<ReturnType<typeof bacaRiwayatPeserta>>[number];
