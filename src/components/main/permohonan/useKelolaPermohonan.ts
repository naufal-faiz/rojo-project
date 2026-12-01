"use client";

import { useState, useTransition } from "react";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { pesertaPermohonanAction } from "@/lib/data/action/permohonanAction";
import type { Pendaftaran } from "@/lib/mock/types";

export function useKelolaPermohonan(id: string) {
  const h = useHasilPeserta("PERMOHONAN_GAGAL_DISIMPAN");
  const [sibuk, mulai] = useTransition();
  const [pilih, setPilih] = useState<string[]>([]);
  const [out, setOut] = useState<Pendaftaran | null>(null);

  const toggle = (idPeserta: string, checked: boolean) => {
    setPilih((s) => (checked ? [...new Set([...s, idPeserta])] : s.filter((x) => x !== idPeserta)));
  };
  const tambahkan = () =>
    mulai(async () => {
      const hasil = await h.jalankan(() => pesertaPermohonanAction(id, "tambah", pilih));
      if (!hasil.sukses) return;
      h.notify("success", "Peserta ditambahkan", `${pilih.length} peserta masuk permohonan.`);
      setPilih([]);
    });
  const konfirmasiKeluar = () =>
    mulai(async () => {
      if (!out) return;
      const hasil = await h.jalankan(() => pesertaPermohonanAction(id, "keluarkan", [out.id]));
      setOut(null);
      if (hasil.sukses) h.notify("success", "Peserta dikeluarkan", "Peserta kembali ke antrean.");
    });
  return { pilih, toggle, tambahkan, out, setOut, konfirmasiKeluar, sibuk, sesiHabis: h.sesiHabis };
}
