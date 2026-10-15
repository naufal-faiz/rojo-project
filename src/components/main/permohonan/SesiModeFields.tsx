"use client";
import React from "react";

interface SesiModeFieldsProps {
  /** Mode pilih tanggal: "single" atau "range" */
  mode: string;
  /** Mengubah mode pilih tanggal */
  setMode: (v: string) => void;
  /** Lewati Sabtu–Minggu saat menambah sesi */
  skipWeekend: boolean;
  /** Mengubah opsi lewati Sabtu–Minggu */
  setSkipWeekend: (v: boolean) => void;
}

/** Pilihan mode tanggal sesi: satu hari, rentang, dan opsi lewati akhir pekan. */
const SesiModeFields: React.FC<SesiModeFieldsProps> = ({
  mode,
  setMode,
  skipWeekend,
  setSkipWeekend,
}) => (
  <div className="mb-2 flex flex-wrap items-center gap-4 text-sm text-gray-700 dark:text-gray-300">
    <label className="flex items-center gap-1.5">
      <input
        type="radio"
        name="mode-sesi"
        checked={mode === "single"}
        onChange={() => setMode("single")}
        className="accent-brand-500"
      />
      Satu hari
    </label>
    <label className="flex items-center gap-1.5">
      <input
        type="radio"
        name="mode-sesi"
        checked={mode === "range"}
        onChange={() => setMode("range")}
        className="accent-brand-500"
      />
      Rentang tanggal
    </label>
    <label className="flex items-center gap-1.5">
      <input
        type="checkbox"
        checked={skipWeekend}
        onChange={(e) => setSkipWeekend(e.target.checked)}
        className="accent-brand-500"
      />
      Lewati Sabtu–Minggu
    </label>
  </div>
);

export default SesiModeFields;
