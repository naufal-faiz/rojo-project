import type { Prisma } from "@/lib/generated/prisma/client";
import type { Dok, Jenis, Pendaftaran } from "@/lib/mock/types";
import { prisma } from "@/lib/prisma";

const cabang = { include: { perusahaan: true } } as const;
export const dokumenAktif = { deletedAt: null, status: "AKTIF", pending: false } as const;
const dokumenTerlihat = {
  deletedAt: null,
  status: { in: ["AKTIF", "PENDING"] as ("AKTIF" | "PENDING")[] },
};
export const pesertaInclude = {
  cabang,
  dokumen: { where: dokumenTerlihat, orderBy: { createdAt: "asc" } },
  _count: { select: { pendaftaran: { where: { deletedAt: null, pelaksanaanId: { not: null } } } } },
} satisfies Prisma.PesertaInclude;

export const pendaftaranInclude = {
  peserta: { include: pesertaInclude },
  cabang,
  dokumen: { where: dokumenTerlihat, orderBy: { createdAt: "asc" } },
} satisfies Prisma.PesertaPelaksanaanInclude;

type Peserta = Prisma.PesertaGetPayload<{ include: typeof pesertaInclude }>;
type Baris = Prisma.PesertaPelaksanaanGetPayload<{ include: typeof pendaftaranInclude }>;
type Cabang = Peserta["cabang"];

export function gunakanDokumen(d: { jenis: string; createdAt: Date }, now = new Date()) {
  if (d.jenis !== "KTP" && d.jenis !== "IJAZAH") return true;
  const batas = new Date(d.createdAt);
  const bulan = batas.getUTCMonth();
  batas.setUTCFullYear(batas.getUTCFullYear() + 5);
  if (batas.getUTCMonth() !== bulan) batas.setUTCDate(0);
  return batas > now;
}

function lokasi(c: Cabang) {
  if (!c || c.deletedAt || c.perusahaan.deletedAt) {
    return { perusahaan: "", depot: "", alamatUsaha: null };
  }
  return {
    perusahaan: c.perusahaan.nama,
    depot: c.tipe === "HQ" ? "" : c.nama,
    alamatUsaha: c.alamat,
  };
}

export function petakanPeserta(p: Peserta, r?: Baris): Pendaftaran {
  const dok: Partial<Record<Jenis, Dok>> = {};
  const dokPending: Partial<Record<Jenis, Dok>> = {};
  for (const d of [...p.dokumen, ...(r?.dokumen ?? [])]) {
    if (d.jenis === "SERTIFIKAT" || !gunakanDokumen(d)) continue;
    const jenis = d.jenis === "PAKTA_INTEGRITAS" ? "PAKTA" : d.jenis;
    const daftar = d.status === "PENDING" ? dokPending : dok;
    daftar[jenis] = { id: d.id, nama: d.namaFile, url: `/api/dokumen/${d.id}`, mime: d.mime };
  }
  return {
    id: r?.id ?? p.id,
    nama: p.nama,
    nik: p.nik,
    tempatLahir: p.tempatLahir,
    tglLahir: p.tanggalLahir.toISOString().slice(0, 10),
    jenisKelamin: p.jenisKelamin,
    hp: p.noHp ?? "",
    alamat: p.alamat ?? "",
    jabatan: p.jabatan ?? "",
    ...lokasi(r ? r.cabang : p.cabang),
    dok,
    dokPending,
    status: r?.statusPendaftaran ?? "DRAFT",
    catatan: r?.catatanKembali ?? "",
    masterOnly: !r,
    jumlahPelatihan: p._count.pendaftaran,
  };
}

export async function bacaPerusahaan(): Promise<Pendaftaran[]> {
  const rows = await prisma.cabang.findMany({
    where: { deletedAt: null, perusahaan: { deletedAt: null } },
    include: { perusahaan: true },
    orderBy: [{ perusahaan: { nama: "asc" } }, { nama: "asc" }],
  });
  return rows.map((c) => ({
    id: c.id,
    nama: "",
    nik: "",
    tempatLahir: "",
    tglLahir: "",
    hp: "",
    alamat: "",
    ...lokasi(c),
    dok: {},
    status: "DRAFT",
    catatan: "",
  }));
}
