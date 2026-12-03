import { redirect } from "next/navigation";
import AntreanView from "@/components/main/antrean/AntreanView";
import { bacaDaftarPeserta, type ParamsPeserta } from "@/lib/data/daftarPeserta";
import { bacaPerusahaan } from "@/lib/data/bacaPeserta";
import { opsiPelatihan } from "@/lib/data/bacaPermohonan";
import { sesiAksi } from "@/lib/data/sesiAksi";
import { prisma } from "@/lib/prisma";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<ParamsPeserta & { tab?: string }>;
}) {
  if (!(await sesiAksi("akses_dashboard"))) redirect("/auth/signin");
  const params = await searchParams;
  const tab = params.tab === "DIKEMBALIKAN" ? "DIKEMBALIKAN" : "SIAP";
  const [daftar, perusahaan, opsi, hitung] = await Promise.all([
    bacaDaftarPeserta(tab, params),
    bacaPerusahaan(),
    opsiPelatihan(),
    prisma.pesertaPelaksanaan.groupBy({
      by: ["statusPendaftaran"],
      where: {
        deletedAt: null,
        pelaksanaanId: null,
        peserta: { deletedAt: null },
        statusPendaftaran: { in: ["SIAP", "DIKEMBALIKAN"] },
      },
      _count: { _all: true },
    }),
  ]);
  const jumlah = {
    SIAP: hitung.find((r) => r.statusPendaftaran === "SIAP")?._count._all ?? 0,
    DIKEMBALIKAN: hitung.find((r) => r.statusPendaftaran === "DIKEMBALIKAN")?._count._all ?? 0,
  };
  return (
    <AntreanView daftar={daftar} tab={tab} jumlah={jumlah} perusahaan={perusahaan} opsi={opsi} />
  );
}
