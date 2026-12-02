import RiwayatView from "@/components/main/riwayat-kegiatan/RiwayatView";
import { redirect } from "next/navigation";
import { sesiAksi } from "@/lib/data/sesiAksi";
import { bacaPermohonan } from "@/lib/data/bacaPermohonan";
import { bacaRiwayatPeserta } from "@/lib/data/bacaRiwayat";
import type { ParamsPeserta } from "@/lib/data/daftarPeserta";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<ParamsPeserta & { kelola?: string }>;
}) {
  if (!(await sesiAksi("kelola_permohonan"))) redirect("/auth/signin");
  const daftar = await bacaPermohonan(await searchParams, "riwayat");
  return <RiwayatView daftar={daftar} peserta={await bacaRiwayatPeserta(daftar)} />;
}
