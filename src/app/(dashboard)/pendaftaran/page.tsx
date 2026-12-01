import { redirect } from "next/navigation";
import PendaftaranView from "@/components/main/pendaftaran/PendaftaranView";
import { bacaDaftarPeserta, type ParamsPeserta } from "@/lib/data/daftarPeserta";
import { bacaPerusahaan } from "@/lib/data/bacaPeserta";
import { sesiAksi } from "@/lib/data/sesiAksi";

export default async function Page({ searchParams }: { searchParams: Promise<ParamsPeserta> }) {
  if (!(await sesiAksi("akses_dashboard"))) redirect("/auth/signin");
  const params = await searchParams;
  const [daftar, perusahaan] = await Promise.all([
    bacaDaftarPeserta("pendaftaran", params),
    bacaPerusahaan(),
  ]);
  return <PendaftaranView daftar={daftar} perusahaan={perusahaan} />;
}
