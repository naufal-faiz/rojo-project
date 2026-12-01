"use client";

import { useState, useTransition } from "react";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { simpanPermohonanAction } from "@/lib/data/action/permohonanAction";
import type { BarisPermohonan } from "@/lib/data/bacaPermohonan";
import type { Permohonan } from "@/lib/mock/types";
import { kosong } from "./permohonanDefaults";
import { useSesiPermohonan } from "./useSesiPermohonan";

export function usePermohonanForm(
  initial: BarisPermohonan | undefined,
  onClose: () => void,
  onSaved?: (id: string) => void,
) {
  const h = useHasilPeserta("PERMOHONAN_GAGAL_DISIMPAN");
  const [sibuk, mulai] = useTransition();
  const [f, setF] = useState<Permohonan>(
    initial ? { ...initial, training: initial.trainingId, kelas: initial.kelasId } : kosong,
  );
  const set = <K extends keyof Permohonan>(k: K, v: Permohonan[K]) =>
    setF((s) => ({ ...s, [k]: v }));
  const ubahTraining = (v: string) => setF((s) => ({ ...s, training: v, kelas: "" }));
  const tanggal = useSesiPermohonan(f.sesi, (value) => set("sesi", value));
  const simpan = () =>
    mulai(async () => {
      const hasil = await h.jalankan(() => simpanPermohonanAction(initial?.id ?? null, f));
      if (!hasil.sukses) return;
      h.notify(
        "success",
        "Permohonan disimpan",
        initial ? "Perubahan diterapkan." : "Pilih peserta dari antrean.",
      );
      onClose();
      onSaved?.(hasil.data);
    });
  return { f, set, ubahTraining, tanggal, simpan, sibuk, sesiHabis: h.sesiHabis };
}
