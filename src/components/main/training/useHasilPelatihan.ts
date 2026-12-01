"use client";

import { useState, useTransition } from "react";
import { useToast } from "@/lib/context/ToastContext";
import { pesanGalat } from "@/lib/data/galat";
import type { HasilPelatihan } from "@/lib/data/pelatihanTypes";

export function useHasilPelatihan() {
  const { notify } = useToast();
  const [sesiHabis, setSesiHabis] = useState(false);
  const [sibuk, mulai] = useTransition();

  const jalankan = async (aksi: () => Promise<HasilPelatihan>) => {
    const hasil = await aksi().catch((): HasilPelatihan => ({
      sukses: false,
      kode: "PELATIHAN_GAGAL_DISIMPAN",
    }));
    if (!hasil.sukses) {
      if (hasil.kode === "SESI_HABIS") setSesiHabis(true);
      else notify("error", "Perubahan belum tersimpan", pesanGalat[hasil.kode]);
    }
    return hasil;
  };

  const pulihkan = (aksi: () => Promise<HasilPelatihan>, pesan: string) =>
    mulai(async () => {
      const hasil = await jalankan(aksi);
      if (hasil.sukses) notify("success", "Data dipulihkan", pesan);
    });

  return { sesiHabis, sibuk, mulai, jalankan, pulihkan, notify };
}
