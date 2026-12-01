"use client";
import React from "react";
import Button from "@/components/ui/button/Button";
import { PlusIcon } from "@/icons";
import type { PesertaPermohonan } from "@/lib/data/bacaPesertaPermohonan";
import { label } from "@/lib/mock/pendaftaranHelpers";
interface KelolaPilihPesertaProps {
  /** Peserta berstatus SIAP (antrean) */
  antrean: PesertaPermohonan["antrean"];
  /** ID peserta yang dicentang */
  pilih: string[];
  /** Menambah/menghapus peserta dari pilihan */
  toggle: (id: string, checked: boolean) => void;
  /** Menambahkan peserta terpilih ke permohonan */
  tambahkan: () => void;
  sibuk: boolean;
}

/** Kelas daftar antrean: kotak bergaris dengan area gulir. */
const KELAS_DAFTAR = [
  "max-h-[300px] divide-y divide-gray-100 overflow-y-auto rounded-xl",
  "border border-gray-200 dark:divide-white/5 dark:border-white/10",
].join(" ");

/** Kolom kanan modal kelola: memilih peserta dari antrean. */
const KelolaPilihPeserta: React.FC<KelolaPilihPesertaProps> = ({
  antrean,
  pilih,
  toggle,
  tambahkan,
  sibuk,
}) => (
  <div>
    <p className="mb-1 text-xs font-medium text-gray-700 dark:text-gray-300">
      Antrean siap ({antrean.length})
    </p>
    <ul className={KELAS_DAFTAR}>
      {antrean.length === 0 && (
        <li className="p-4 text-center text-sm text-gray-500">Antrean kosong.</li>
      )}
      {antrean.map((r) => (
        <li key={r.id}>
          <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 hover:bg-gray-50 dark:hover:bg-white/5">
            <input
              type="checkbox"
              className="h-4 w-4 accent-brand-500"
              checked={pilih.includes(r.id)}
              disabled={sibuk}
              onChange={(e) => toggle(r.id, e.target.checked)}
            />
            <span className="min-w-0">
              <span className="block truncate text-sm text-gray-800 dark:text-white/90">
                {r.nama}
              </span>
              <span className="block truncate text-xs text-gray-500">{label(r)}</span>
            </span>
          </label>
        </li>
      ))}
    </ul>
    <div className="mt-2 flex justify-end">
      <Button
        size="sm"
        startIcon={<PlusIcon className="size-4" />}
        disabled={sibuk || !pilih.length}
        onClick={tambahkan}
      >
        Tambahkan terpilih
      </Button>
    </div>
  </div>
);

export default KelolaPilihPeserta;
