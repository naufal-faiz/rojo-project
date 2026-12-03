"use client";

import { useState } from "react";
import PageHeader from "@/components/main/common/PageHeader";
import { useUnduhan } from "@/lib/context/UnduhanContext";
import { tugasAktif } from "@/lib/context/useToastUnduhan";
import { useIzin } from "@/lib/context/AksesContext";
import NotificationItem from "./NotificationItem";
import DaftarAktivitas from "./DaftarAktivitas";
import BacaSemua from "./BacaSemua";

const panel = "min-w-0 rounded-xl border border-gray-200 p-4 dark:border-gray-800";
const kolom = "grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]";

export default function NotifikasiView() {
  const bolehUnduh = useIzin("kelola_unduhan");
  const { daftar, statusDaftar, mulai, unduh } = useUnduhan();
  const [status, setStatus] = useState("semua");
  const tampil = daftar.filter(
    (tugas) =>
      status === "semua" || (status === "aktif" ? tugasAktif(tugas) : tugas.status === status),
  );
  return (
    <>
      <PageHeader
        title="Notifikasi"
        description="Aktivitas pendaftaran dan riwayat unduhan Anda."
      />
      <div className={bolehUnduh ? kolom : "max-w-2xl"}>
        <section className={panel}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Aktivitas pendaftaran</h2>
            <BacaSemua />
          </div>
          <DaftarAktivitas />
        </section>
        {bolehUnduh && (
          <section className={panel}>
            <h2 className="mb-2 font-semibold">Unduhan ZIP</h2>
            <label className="flex flex-wrap items-center gap-2 text-sm">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-9 rounded-lg border border-gray-300 bg-transparent px-2 dark:border-gray-700"
              >
                <option value="semua">Semua status</option>
                <option value="aktif">Sedang diproses</option>
                <option value="SELESAI">Siap diunduh</option>
                <option value="GAGAL">Gagal atau kedaluwarsa</option>
                <option value="DIBATALKAN">Dibatalkan</option>
              </select>
            </label>
            <ul className="mt-3">
              {!tampil.length && (
                <li role="status" className="py-3 text-sm text-gray-600 dark:text-gray-400">
                  {statusDaftar === "memuat"
                    ? "Memuat unduhan…"
                    : statusDaftar === "gagal"
                      ? "Riwayat unduhan belum bisa dimuat."
                      : daftar.length
                        ? "Tidak ada unduhan dengan status ini."
                        : "Belum ada unduhan."}
                </li>
              )}
              {tampil.map((tugas) => (
                <NotificationItem key={tugas.id} tugas={tugas} mulai={mulai} unduh={unduh} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
