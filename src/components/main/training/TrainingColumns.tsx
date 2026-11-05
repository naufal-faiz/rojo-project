"use client";
import React from "react";
import Badge from "@/components/ui/badge/Badge";
import ActionButton from "@/components/main/common/ActionButton";
import { Edit, TrashBinIcon } from "@/icons";
import type { Training, KelasItem } from "@/lib/mock/types";

/** Definisi kolom tabel pelatihan. */
type KolomTraining = { header: string; cell: (t: Training) => React.ReactNode };

interface TrainingColumnsProps {
  /** Daftar kelas milik satu pelatihan */
  kelasDari: (t: Training) => KelasItem[];
  /** Membuka form edit */
  onEdit: (t: Training) => void;
  /** Meminta konfirmasi hapus */
  onHapus: (t: Training) => void;
}

/** Kolom tabel pelatihan beserta kolom aksi. */
export const trainingColumns = ({
  kelasDari,
  onEdit,
  onHapus,
}: TrainingColumnsProps): KolomTraining[] => [
  {
    header: "Pelatihan",
    cell: (t) => (
      <span className="text-sm font-medium text-gray-800 dark:text-white/90">{t.nama}</span>
    ),
  },
  {
    header: "Kelas",
    cell: (t) => (
      <div className="flex flex-wrap gap-1">
        {kelasDari(t).length ? (
          kelasDari(t).map((k) => (
            <Badge key={k.id} size="sm" color="light">
              {k.nama}
            </Badge>
          ))
        ) : (
          <span className="text-xs text-gray-400">Belum ada kelas</span>
        )}
      </div>
    ),
  },
  {
    header: "Aksi",
    cell: (t) => (
      <div className="flex flex-wrap gap-2">
        <ActionButton icon={<Edit />} onClick={() => onEdit(t)}>
          Edit
        </ActionButton>
        <ActionButton tone="error" icon={<TrashBinIcon />} onClick={() => onHapus(t)}>
          Hapus
        </ActionButton>
      </div>
    ),
  },
];
