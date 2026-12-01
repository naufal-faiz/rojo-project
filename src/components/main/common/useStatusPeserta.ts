"use client";

import { useTransition } from "react";
import type { HasilData } from "@/lib/data/pesertaInput";
import { useHasilPeserta } from "./useHasilPeserta";

export function useStatusPeserta() {
  const [sibuk, mulai] = useTransition();
  const h = useHasilPeserta();
  const hapusData = (
    hapus: () => Promise<HasilData<string | null>>,
    pulihkan: (waktu: string) => Promise<HasilData<string | null>>,
    label: string,
    tutup: () => void,
  ) =>
    mulai(async () => {
      const hasil = await h.jalankan(hapus);
      tutup();
      if (!hasil.sukses || !hasil.data) return;
      const waktu = hasil.data;
      h.notify("success", label + " dihapus", "Data dipindahkan dari daftar aktif.", {
        label: "Urungkan",
        run: () =>
          mulai(async () => {
            const kembali = await h.jalankan(() => pulihkan(waktu));
            if (kembali.sukses)
              h.notify("success", label + " dipulihkan", "Data kembali ke daftar aktif.");
          }),
      });
    });
  return { ...h, sibuk, mulai, hapusData };
}
