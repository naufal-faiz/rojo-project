import { redirect } from "next/navigation";
import PageHeader from "@/components/main/common/PageHeader";
import AkunForm from "@/components/main/Dropdown/AkunForm";
import FotoProfilForm from "@/components/main/Dropdown/FotoProfilForm";
import { penggunaAksi } from "@/lib/data/sesiAksi";
import { identitasAkun } from "@/lib/data/identitasAkun";

export default async function Page() {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) redirect("/auth/signin");
  const akun = identitasAkun(user);
  return (
    <>
      <PageHeader title="Profil saya" description="Atur identitas dan kontak profil Anda." />
      <FotoProfilForm akun={{ foto: akun.foto, inisial: akun.inisial }} />
      <AkunForm nama={akun.nama} noHp={akun.noHp} />
    </>
  );
}
