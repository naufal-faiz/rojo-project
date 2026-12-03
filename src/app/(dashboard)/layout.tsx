import { redirect } from "next/navigation";
import DashboardLayout from "@/layout/DashboardLayout";
import { penggunaAksi } from "@/lib/data/sesiAksi";
import { identitasAkun } from "@/lib/data/identitasAkun";
import { roleAplikasi } from "@/lib/data/izin";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) redirect("/auth/signin");
  return (
    <DashboardLayout akun={identitasAkun(user)} role={roleAplikasi(user)}>
      {children}
    </DashboardLayout>
  );
}
