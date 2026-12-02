import React from "react";
import Link from "next/link";
import PageHeader from "@/components/main/common/PageHeader";
import type { bacaDashboard } from "@/lib/data/bacaDashboard";
/** Kelas kartu ringkasan dashboard. */
const KELAS_KARTU = [
  "rounded-xl border border-gray-200 p-4 hover:bg-gray-50",
  "dark:border-white/10 dark:hover:bg-white/5",
].join(" ");

export default function DashboardView({
  ringkasan,
}: {
  ringkasan: Awaited<ReturnType<typeof bacaDashboard>>;
}) {
  const stat = [
    ["Siap di antrean", ringkasan.antrean, "/antrean"],
    ["Permohonan berjalan", ringkasan.berjalan, "/permohonan"],
    ["Permohonan mendatang", ringkasan.mendatang, "/permohonan"],
  ] as const;
  return (
    <>
      <PageHeader title="Dashboard" description="Ringkasan pendaftaran dan permohonan" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {stat.map(([t, v, h]) => (
          <Link key={t} href={h} className={KELAS_KARTU}>
            <p className="text-xs text-gray-500">{t}</p>
            <p className="mt-1 text-2xl font-semibold text-gray-800 dark:text-white/90">{v}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
