"use client";

import { useEffect, useState } from "react";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { riwayatPesertaAction } from "@/lib/data/action/riwayatPesertaAction";
import { formatSesi } from "@/lib/mock/sesi";
import { HASIL } from "@/lib/mock/constants";

type Riwayat = Awaited<ReturnType<typeof riwayatPesertaAction>>;

export default function RiwayatPeserta({ id }: { id?: string }) {
  const [hasil, setHasil] = useState<Riwayat | null>(null);
  useEffect(() => {
    if (!id) return;
    let aktif = true;
    void riwayatPesertaAction(id)
      .then((data) => {
        if (aktif) setHasil(data);
      })
      .catch(() => {
        if (aktif) setHasil({ sukses: false, kode: "PESERTA_GAGAL_DISIMPAN" });
      });
    return () => {
      aktif = false;
    };
  }, [id]);

  if (hasil?.sukses === false && hasil.kode === "SESI_HABIS") return <SesiHabisDialog />;
  const rows = hasil?.sukses ? hasil.data : [];
  let pesan = "Belum pernah mengikuti pelatihan.";
  if (id && !hasil) pesan = "Memuat riwayat…";
  if (hasil?.sukses === false) pesan = "Riwayat belum dapat dimuat.";
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-gray-700 dark:text-gray-300">Riwayat pelatihan</p>
      <ul className="max-h-64 divide-y overflow-auto rounded-xl border dark:border-white/10">
        {rows.length === 0 && <li className="px-3 py-2 text-sm text-gray-500">{pesan}</li>}
        {rows.map((row) => (
          <li key={row.id} className="px-3 py-2">
            <p className="text-sm text-gray-800 dark:text-gray-100">
              {row.training} · {row.kelas}
            </p>
            <p className="text-xs text-gray-500">{formatSesi(row.sesi)}</p>
            {row.hasil && (
              <p className="text-xs text-gray-500">
                {HASIL.find((x) => x.value === row.hasil)?.label}
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-gray-500">Dokumen diubah lewat halaman Pendaftaran.</p>
    </div>
  );
}
