"use client";
import React from "react";
import type { Jenis, Dok } from "@/lib/mock/types";
import { JENIS } from "@/lib/mock/constants";
/** Kelas judul kolom dokumen. */
const KELAS_INFO = [
  "mb-2 rounded-lg border border-blue-light-200 bg-blue-light-50 px-2 py-1.5",
  "text-xs font-medium text-blue-light-700 dark:border-blue-light-500/30",
  "dark:bg-blue-light-500/15 dark:text-blue-light-300",
].join(" ");

/** Kelas lencana "Selalu baru" pada pakta integritas. */
const KELAS_LENCANA = [
  "ml-1 inline-block rounded border border-warning-200 bg-warning-50 px-1.5 py-0.5",
  "text-xs font-medium text-warning-700 dark:border-warning-500/30",
  "dark:bg-warning-500/15 dark:text-warning-300",
].join(" ");

/** Kelas tombol pilih/ganti dokumen. */
const KELAS_TOMBOL = [
  "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-gray-700",
  "ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:text-gray-300",
  "dark:ring-gray-700 dark:hover:bg-white/5",
].join(" ");

interface PendaftaranDokumenFieldsProps {
  /** Dokumen yang sudah tersimpan */
  dok: Partial<Record<Jenis, Dok>>;
  /** Dokumen pengganti yang menunggu konfirmasi */
  pending: Partial<Record<Jenis, Dok>>;
  /** Memilih file untuk satu jenis dokumen */
  pilihFile: (j: Jenis, file?: File) => void;
  /** Membatalkan penggantian satu dokumen */
  batalkanGanti: (j: Jenis) => void;
}

/** Kolom kanan form: unggah dan ganti lima dokumen pendaftaran. */
const PendaftaranDokumenFields: React.FC<PendaftaranDokumenFieldsProps> = ({
  dok,
  pending,
  pilihFile,
  batalkanGanti,
}) => (
  <div className="rounded-xl border border-gray-200 p-3 dark:border-white/10">
    <p className={KELAS_INFO}>Dokumen (png, jpg, jpeg, pdf · maks 3 MB)</p>
    <ul className="flex flex-col divide-y divide-gray-100 dark:divide-white/5">
      {JENIS.map((j) => {
        const p = pending[j.key];
        const cur = p ?? dok[j.key];
        return (
          <li key={j.key} className="flex items-center justify-between gap-2 py-1.5">
            <div className="min-w-0">
              <p className="text-sm text-gray-800 dark:text-white/90">
                {j.label}
                {j.key === "PAKTA" && <span className={KELAS_LENCANA}>Selalu baru</span>}
              </p>
              <p className="truncate text-xs text-gray-500">
                {cur ? `${p ? "Pengganti: " : ""}${cur.nama}` : "Belum ada"}
              </p>
              {p && (
                <button
                  type="button"
                  className="text-xs text-brand-500"
                  onClick={() => batalkanGanti(j.key)}
                >
                  Batalkan penggantian
                </button>
              )}
            </div>
            <label className={KELAS_TOMBOL}>
              {cur ? "Ganti" : "Pilih"}
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.pdf"
                className="hidden"
                onChange={(e) => {
                  pilihFile(j.key, e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          </li>
        );
      })}
    </ul>
  </div>
);

export default PendaftaranDokumenFields;
