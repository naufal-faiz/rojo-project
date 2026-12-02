import { redirect } from "next/navigation";
import PageHeader from "@/components/main/common/PageHeader";
import AkunForm from "@/components/main/Dropdown/AkunForm";
import { penggunaAksi } from "@/lib/data/sesiAksi";
import { identitasAkun } from "@/lib/data/identitasAkun";

export default async function Page() {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) redirect("/auth/signin");
  const akun = identitasAkun(user);
  return (
    <>
      <PageHeader title="Profil saya" description="Atur nama yang tampil di menu akun." />
      <AkunForm nama={akun.nama} />
    </>
  );
}
