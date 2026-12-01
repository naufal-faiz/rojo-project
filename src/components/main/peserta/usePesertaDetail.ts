"use client";

import { useState, useTransition } from "react";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { simpanPesertaAction } from "@/lib/data/action/pesertaAction";
import { kosong } from "@/components/main/pendaftaran/pendaftaranStatus";
import { patchPerusahaan } from "@/components/main/pendaftaran/pendaftaranMaster";
import type { Pendaftaran } from "@/lib/mock/types";

export function usePesertaDetail(
  m: Pendaftaran | null,
  onClose: () => void,
  perusahaan: Pendaftaran[],
) {
  const { jalankan, notify, sesiHabis } = useHasilPeserta();
  const [f, setF] = useState<Pendaftaran>(m ?? kosong);
  const [sibuk, mulai] = useTransition();
  const pilihPerusahaan = (value: string) => {
    setF((s) => ({ ...s, ...patchPerusahaan(perusahaan, value).patch }));
  };
  const simpan = () =>
    mulai(async () => {
      const hasil = await jalankan(() => simpanPesertaAction(m?.id ?? null, f));
      if (!hasil.sukses) return;
      notify("success", "Peserta disimpan", "Data tersedia di master peserta.");
      onClose();
    });
  return { f, setF, pilihPerusahaan, simpan, sesiHabis, sibuk };
}
