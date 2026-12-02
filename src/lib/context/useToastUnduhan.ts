"use client";

import { useCallback, useRef } from "react";
import type { TargetZip, TugasZip } from "@/lib/data/zipTypes";
import { pesanGalat } from "@/lib/data/galat";
import { useToast } from "./ToastContext";

export const tugasAktif = (t: TugasZip) => t.status === "ANTRE" || t.status === "BERJALAN";
export const jenisUnduhan = (t: TargetZip) =>
  t.tipe === "PESERTA" ? "ZIP peserta" : "ZIP permohonan";

export function useToastUnduhan(
  batal: (id: string) => void,
  unduh: (id: string) => void,
  ulang: (target: TargetZip) => void,
) {
  const ids = useRef(new Map<string, number>());
  const unduhanDiminta = useRef(new Set<string>());
  const { startProgress, updateProgress, finishProgress, notify } = useToast();
  return useCallback(
    (t: TugasZip, baru = false) => {
      if (baru) unduhanDiminta.current.add(t.id);
      const idToast = ids.current.get(t.id);
      const title = jenisUnduhan(t);
      if (tugasAktif(t)) {
        const jumlah =
          t.tahap === "Mengambil dari Drive" ? ` (${t.fileSelesai}/${t.totalFile})` : "";
        const progress = {
          title,
          message: t.tahap + jumlah,
          percent: t.percent,
          cancel: () => batal(t.id),
        };
        if (idToast === undefined) ids.current.set(t.id, startProgress(progress));
        else updateProgress(idToast, progress);
        return;
      }
      if (idToast === undefined && !baru) return;
      const selesai = t.status === "SELESAI";
      const otomatis = unduhanDiminta.current.delete(t.id) && selesai;
      const dibatalkan = t.status === "DIBATALKAN";
      const result = {
        variant: selesai
          ? ("success" as const)
          : dibatalkan
            ? ("info" as const)
            : ("error" as const),
        title,
        message: selesai
          ? otomatis
            ? "ZIP siap. Unduhan dimulai otomatis."
            : "ZIP siap. Buka ikon lonceng untuk mengunduh."
          : dibatalkan
            ? "Unduhan dibatalkan."
            : pesanGalat[t.kode ?? "ZIP_GAGAL"],
        action: selesai || dibatalkan ? undefined : { label: "Coba lagi", run: () => ulang(t) },
      };
      if (idToast === undefined) notify(result.variant, title, result.message, result.action);
      else {
        finishProgress(idToast, result);
        ids.current.delete(t.id);
      }
      if (otomatis) unduh(t.id);
    },
    [startProgress, updateProgress, finishProgress, notify, batal, unduh, ulang],
  );
}
