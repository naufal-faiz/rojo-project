"use client";
import React from "react";
import ActionButton from "@/components/main/common/ActionButton";
import DokumenChips from "@/components/main/pendaftaran/DokumenChips";
import { Edit, Undo, Zip } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import { label } from "@/lib/mock/pendaftaranHelpers";
import { Tab } from "./useAntrean";

/** Definisi kolom tabel antrean. */
type KolomAntrean = { header: string; cell: (r: Pendaftaran) => React.ReactNode };

interface AntreanColumnsProps {
  /** Tab yang sedang aktif */
  tab: Tab;
  /** Aksi edit pendaftaran */
  onEdit: (r: Pendaftaran) => void;
  /** Meminta konfirmasi pengembalian ke Anggi */
  onKembalikan: (r: Pendaftaran) => void;
  onUnduh: (r: Pendaftaran) => void;
}

/** Kolom tabel antrean; kolom catatan hanya muncul pada tab dikembalikan. */
export const antreanColumns = ({
  tab,
  onEdit,
  onKembalikan,
  onUnduh,
}: AntreanColumnsProps): KolomAntrean[] => [
  {
    header: "Peserta",
    cell: (r) => (
      <div>
        <div className="text-sm font-medium text-gray-800 dark:text-white/90">{r.nama}</div>
        <div className="text-xs text-gray-500">{r.nik}</div>
      </div>
    ),
  },
  {
    header: "Perusahaan",
    cell: (r) => <span className="text-sm text-gray-700 dark:text-gray-300">{label(r)}</span>,
  },
  { header: "Dokumen", cell: (r) => <DokumenChips dok={r.dok} /> },
  ...(tab === "DIKEMBALIKAN"
    ? [
        {
          header: "Catatan",
          cell: (r: Pendaftaran) => <span className="text-sm text-error-600">{r.catatan}</span>,
        },
      ]
    : []),
  {
    header: "Aksi",
    cell: (r) => (
      <div className="flex flex-wrap gap-2">
        <ActionButton tone="info" icon={<Edit />} onClick={() => onEdit(r)}>
          Edit
        </ActionButton>
        <ActionButton tone="success" icon={<Zip />} onClick={() => onUnduh(r)}>
          Unduh
        </ActionButton>
        {tab === "SIAP" && (
          <ActionButton tone="warning" icon={<Undo />} onClick={() => onKembalikan(r)}>
            Kembalikan
          </ActionButton>
        )}
      </div>
    ),
  },
];
