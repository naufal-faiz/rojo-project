"use client";

import { useNotifikasiAktivitas } from "@/lib/context/NotifikasiAktivitasContext";

const kelas = [
  "shrink-0 cursor-pointer rounded-sm text-xs font-medium text-brand-700 hover:underline",
  "disabled:cursor-wait disabled:opacity-50 dark:text-brand-400",
].join(" ");

export default function BacaSemua() {
  const { data, sibuk, tandai } = useNotifikasiAktivitas();
  if (data.belumDibaca === 0) return null;

  return (
    <button
      type="button"
      className={kelas}
      disabled={sibuk}
      onClick={() => void tandai()}
      aria-label="Tandai semua notifikasi dibaca"
    >
      Baca semua
    </button>
  );
}
