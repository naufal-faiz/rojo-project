import { redirect } from "next/navigation";
import PermohonanView from "@/components/main/permohonan/PermohonanView";
import { bacaPermohonan, opsiPelatihan } from "@/lib/data/bacaPermohonan";
import { bacaPesertaPermohonan } from "@/lib/data/bacaPesertaPermohonan";
import type { ParamsPeserta } from "@/lib/data/daftarPeserta";
import { sesiAksi } from "@/lib/data/sesiAksi";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<ParamsPeserta & { kelola?: string }>;
}) {
  if (!(await sesiAksi("kelola_permohonan"))) redirect("/auth/signin");
  const params = await searchParams;
  const [daftar, opsi] = await Promise.all([bacaPermohonan(params), opsiPelatihan()]);
  const detail = daftar.aktif
    ? await bacaPesertaPermohonan(daftar.aktif.id, daftar.aktif.status === "DIBATALKAN")
    : null;
  return <PermohonanView daftar={daftar} opsi={opsi} detail={detail} />;
}
