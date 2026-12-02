import { redirect } from "next/navigation";
import DashboardView from "@/components/main/dashboard/DashboardView";
import { bacaDashboard } from "@/lib/data/bacaDashboard";
import { sesiAksi } from "@/lib/data/sesiAksi";

export default async function Page() {
  if (!(await sesiAksi("akses_dashboard"))) redirect("/auth/signin");
  return <DashboardView ringkasan={await bacaDashboard()} />;
}
