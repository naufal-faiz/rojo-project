import { redirect } from "next/navigation";
import DashboardView from "@/components/main/dashboard/DashboardView";
import TindakLanjutDashboard from "@/components/main/dashboard/TindakLanjutDashboard";
import { bacaDashboard } from "@/lib/data/bacaDashboard";
import { bacaTindakLanjutDashboard } from "@/lib/data/bacaTindakLanjutDashboard";
import { roleAplikasi } from "@/lib/data/izin";
import { penggunaAksi } from "@/lib/data/sesiAksi";

export default async function Page() {
  const role = roleAplikasi(await penggunaAksi("akses_dashboard"));
  if (!role) redirect("/auth/signin");
  const [ringkasan, daftar] = await Promise.all([bacaDashboard(), bacaTindakLanjutDashboard(role)]);
  return (
    <>
      <DashboardView ringkasan={ringkasan} />
      <TindakLanjutDashboard role={role} daftar={daftar} />
    </>
  );
}
