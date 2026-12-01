"use client";

import { useState } from "react";
import { sessionDates } from "@/lib/session-dates";
import { useToast } from "@/lib/context/ToastContext";

export function useSesiPermohonan(sesi: string[], setSesi: (value: string[]) => void) {
  const { notify } = useToast();
  const [tgl, setTgl] = useState("");
  const [akhir, setAkhir] = useState("");
  const [mode, setMode] = useState("single");
  const [skipWeekend, setSkipWeekend] = useState(false);
  const tambahSesi = () => {
    if (!tgl || (mode === "range" && !akhir)) {
      return notify("error", "Tanggal belum lengkap", "Pilih tanggal sesi melalui kalender.");
    }
    if (mode === "range" && akhir < tgl) {
      return notify(
        "error",
        "Rentang tidak valid",
        "Tanggal akhir harus sama atau setelah tanggal awal.",
      );
    }
    const dates = sessionDates(tgl, mode === "range" ? akhir : tgl, skipWeekend);
    if (!dates.length) {
      return notify(
        "warning",
        "Tidak ada hari terpilih",
        "Pilih tanggal lain atau ubah opsi lewati akhir pekan.",
      );
    }
    const added = dates.filter((d) => !sesi.includes(d));
    if (!added.length) {
      return notify("info", "Sesi sudah ada", "Tanggal yang dipilih sudah tercantum dalam sesi.");
    }
    setSesi([...sesi, ...added].sort());
    setTgl("");
    setAkhir("");
  };
  const hapusSesi = (d: string) => setSesi(sesi.filter((x) => x !== d));
  return {
    tgl,
    setTgl,
    akhir,
    setAkhir,
    mode,
    setMode,
    skipWeekend,
    setSkipWeekend,
    tambahSesi,
    hapusSesi,
  };
}
