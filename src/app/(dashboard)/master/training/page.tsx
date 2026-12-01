import TrainingView from "@/components/main/training/TrainingView";
import { bacaPelatihan } from "@/lib/data/bacaPelatihan";
import { bolehMelakukan } from "@/lib/data/izin";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!bolehMelakukan(user, "akses_dashboard")) redirect("/auth/signin");

  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const page = typeof params.page === "string" ? Number(params.page) : 1;
  return (
    <TrainingView daftar={await bacaPelatihan(query, Number.isSafeInteger(page) ? page : 1)} />
  );
}
