"use client";
import React from "react";
import Badge from "@/components/ui/badge/Badge";
import ActionButton from "@/components/main/common/ActionButton";
import DokumenChips from "./DokumenChips";
import { CheckLineIcon, Edit, TrashBinIcon } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import { label } from "@/lib/mock/pendaftaranHelpers";
import { statusUi } from "./pendaftaranStatus";

/** Definisi kolom tabel pendaftaran. */
type KolomPendaftaran = { header: string; cell: (r: Pendaftaran) => React.ReactNode };

interface PendaftaranColumnsProps {
  /** Membuka form edit */
  onEdit: (r: Pendaftaran) => void;
  /** Meminta konfirmasi hapus */
  onHapus: (r: Pendaftaran) => void;
  /** Menandai pendaftaran lengkap */
  onLengkap?: (r: Pendaftaran) => void;
}

/** Kolom tabel pendaftaran, termasuk badge status dan kolom aksi. */
export const pendaftaranColumns = ({
  onEdit,
  onHapus,
  onLengkap,
}: PendaftaranColumnsProps): KolomPendaftaran[] => [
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
  {
    header: "Status",
    cell: (r) => (
      <Badge size="sm" color={statusUi[r.status].c}>
        {statusUi[r.status].t}
      </Badge>
    ),
  },
  {
    header: "Aksi",
    cell: (r) => (
      <div className="flex flex-wrap gap-2">
        {r.status !== "DIPAKAI" && (
          <ActionButton tone="info" icon={<Edit />} onClick={() => onEdit(r)}>
            Edit
          </ActionButton>
        )}
        {r.status !== "DIPAKAI" && (
          <ActionButton tone="error" icon={<TrashBinIcon />} onClick={() => onHapus(r)}>
            Hapus
          </ActionButton>
        )}
        {onLengkap && (r.status === "DRAFT" || r.status === "DIKEMBALIKAN") && (
          <ActionButton tone="success" icon={<CheckLineIcon />} onClick={() => onLengkap(r)}>
            Lengkap
          </ActionButton>
        )}
      </div>
    ),
  },
];
