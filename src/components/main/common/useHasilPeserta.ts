"use client";

import { useState } from "react";
import { useToast } from "@/lib/context/ToastContext";
import { pesanGalat, type KodeGalat } from "@/lib/data/galat";
import type { HasilData } from "@/lib/data/pesertaInput";

export function useHasilPeserta(kodeDefault: KodeGalat = "PESERTA_GAGAL_DISIMPAN") {
  const [sesiHabis, setSesiHabis] = useState(false);
  const toast = useToast();
  const laporkan = (kode: KodeGalat) => {
    if (kode === "SESI_HABIS") setSesiHabis(true);
    else toast.notify("error", "Perubahan belum tersimpan", pesanGalat[kode]);
  };
  const jalankan = async <T>(aksi: () => Promise<HasilData<T>>) => {
    const hasil = await aksi().catch((): HasilData<T> => ({
      sukses: false,
      kode: kodeDefault,
    }));
    if (!hasil.sukses) laporkan(hasil.kode);
    return hasil;
  };
  return { ...toast, sesiHabis, laporkan, jalankan };
}
