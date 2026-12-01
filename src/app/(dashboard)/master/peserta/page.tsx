import { redirect } from "next/navigation";
import PesertaView from "@/components/main/peserta/PesertaView";
import { bacaDaftarPeserta, type ParamsPeserta } from "@/lib/data/daftarPeserta";
import { bacaPerusahaan } from "@/lib/data/bacaPeserta";
import { sesiAksi } from "@/lib/data/sesiAksi";

export default async function Page({ searchParams }: { searchParams: Promise<ParamsPeserta> }) {
  if (!(await sesiAksi("akses_dashboard"))) redirect("/auth/signin");
  const params = await searchParams;
  const [daftar, perusahaan] = await Promise.all([
    bacaDaftarPeserta("master", params),
    bacaPerusahaan(),
  ]);
  return <PesertaView daftar={daftar} perusahaan={perusahaan} />;
}
