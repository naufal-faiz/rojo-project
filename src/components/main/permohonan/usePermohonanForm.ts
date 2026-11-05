"use client";
import { useState } from "react";
import { sessionDates } from "@/lib/session-dates";
import { useToast } from "@/lib/context/ToastContext";
import type { Permohonan } from "@/lib/mock/types";
import { useStore } from "@/lib/mock/useStore";
import { kosong } from "./permohonanDefaults";

/**
 * State form buat permohonan: field, tanggal sesi, tambah/hapus sesi, dan simpan.
 * `onClose` dipanggil setelah data tersimpan.
 */
export function usePermohonanForm(onClose: () => void, onSaved?: (id: string) => void) {
  const { addP, training, kelasList } = useStore();
  const { notify } = useToast();
  const [f, setF] = useState<Permohonan>(kosong);
  const [tgl, setTgl] = useState("");
  const [akhir, setAkhir] = useState("");
  const [mode, setMode] = useState("single");
  const [skipWeekend, setSkipWeekend] = useState(false);
  const set = <K extends keyof Permohonan>(k: K, v: Permohonan[K]) => {
    setF((s) => ({ ...s, [k]: v }));
  };
  const ubahTraining = (v: string) => setF((s) => ({ ...s, training: v, kelas: "" }));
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
        "Tanggal jatuh pada Sabtu–Minggu. Pilih tanggal lain atau nonaktifkan opsi lewati.",
      );
    }
    const added = dates.filter((d) => !f.sesi.includes(d));
    if (!added.length) {
      return notify("info", "Sesi sudah ada", "Tanggal yang dipilih sudah tercantum dalam sesi.");
    }
    set("sesi", [...new Set([...f.sesi, ...dates])].sort());
    setTgl("");
    setAkhir("");
    notify("success", "Sesi ditambahkan", `${added.length} tanggal ditambahkan tanpa duplikat.`);
  };
  const hapusSesi = (d: string) =>
    set(
      "sesi",
      f.sesi.filter((x) => x !== d),
    );
  const simpan = () => {
    if (!f.training || !f.kelas || !f.sesi.length) {
      return notify(
        "error",
        "Data belum lengkap",
        "Pelatihan, kelas, dan minimal satu tanggal sesi wajib diisi.",
      );
    }
    const id = crypto.randomUUID();
    addP({ ...f, id });
    notify("success", "Berhasil", "Permohonan dibuat.");
    onClose();
    onSaved?.(id);
  };
  return {
    f,
    set,
    ubahTraining,
    training,
    kelasList,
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
    simpan,
  };
}
