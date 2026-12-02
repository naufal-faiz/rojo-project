import { redirect } from "next/navigation";
import PageHeader from "@/components/main/common/PageHeader";
import ProfilForm from "@/components/main/Dropdown/ProfilForm";
import FotoProfilForm from "@/components/main/Dropdown/FotoProfilForm";
import { penggunaAksi } from "@/lib/data/sesiAksi";
import { identitasAkun } from "@/lib/data/identitasAkun";
import { biodataAkun } from "@/lib/data/biodataAkun";

export default async function Page() {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) redirect("/auth/signin");
  const akun = identitasAkun(user);
  return (
    <>
      <PageHeader
        title="Profil saya"
        description="Perbarui foto, identitas, dan kontak profil Anda."
      />
      <div className="grid max-w-4xl items-start gap-4 lg:grid-cols-[minmax(220px,1fr)_2fr]">
        <FotoProfilForm akun={{ foto: akun.foto, inisial: akun.inisial, nama: akun.nama }} />
        <ProfilForm biodata={biodataAkun(user)} />
      </div>
    </>
  );
}
