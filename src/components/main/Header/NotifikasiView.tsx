"use client";

import { useState } from "react";
import PageHeader from "@/components/main/common/PageHeader";
import { useUnduhan } from "@/lib/context/UnduhanContext";
import { tugasAktif } from "@/lib/context/useToastUnduhan";
import { useIzin } from "@/lib/context/AksesContext";
import NotificationItem from "./NotificationItem";
import DaftarAktivitas from "./DaftarAktivitas";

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
      <section className="mb-4 max-w-2xl rounded-xl border border-gray-200 p-4 dark:border-gray-800">
        <h2 className="mb-2 font-semibold">Aktivitas pendaftaran</h2>
        <DaftarAktivitas />
      </section>
      {bolehUnduh && (
        <section className="max-w-2xl rounded-xl border border-gray-200 p-4 dark:border-gray-800">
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
    </>
  );
}
