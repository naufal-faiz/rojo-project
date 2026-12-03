"use client";
import React from "react";
import Badge from "@/components/ui/badge/Badge";
import ActionButton from "@/components/main/common/ActionButton";
import DetailButton from "@/components/main/common/DetailButton";
import { CloseLineIcon, Manage, Zip } from "@/icons";
import type { Permohonan } from "@/lib/mock/types";
import { formatSesi, statusJadwal } from "@/lib/mock/sesi";

/** Definisi kolom tabel permohonan. */
type KolomPermohonan = { header: string; cell: (p: Permohonan) => React.ReactNode };

interface PermohonanColumnsProps {
  /** Jumlah peserta yang terdaftar pada satu permohonan */
  jumlahPeserta: (id: string) => number;
  /** Membuka modal kelola */
  onKelola: (p: Permohonan) => void;
  /** Aksi batalkan permohonan */
  onBatal?: (p: Permohonan) => void;
  onUnduh?: (p: Permohonan) => void;
}

/** Kolom tabel permohonan, termasuk kolom aksi. */
export const permohonanColumns = ({
  jumlahPeserta,
  onKelola,
  onBatal,
  onUnduh,
}: PermohonanColumnsProps): KolomPermohonan[] => [
  {
    header: "Pelatihan",
    cell: (p) => (
      <div>
        <div className="text-sm font-medium text-gray-800 dark:text-white/90">{p.training}</div>
        <div className="text-xs text-gray-500">{p.kelas}</div>
      </div>
    ),
  },
  {
    header: "Sesi",
    cell: (p) => (
      <span className="text-sm text-gray-700 dark:text-gray-300">{formatSesi(p.sesi)}</span>
    ),
  },
  {
    header: "No. permohonan",
    cell: (p) => <span className="text-sm text-gray-700 dark:text-gray-300">{p.no || "-"}</span>,
  },
  { header: "Peserta", cell: (p) => <span className="text-sm">{jumlahPeserta(p.id)}</span> },
  {
    header: "Status",
    cell: (p) => {
      const s = statusJadwal(p);
      return (
        <Badge size="sm" color={s.c}>
          {s.t}
        </Badge>
      );
    },
  },
  {
    header: "Aksi",
    cell: (p) => (
      <div className="flex flex-wrap gap-2">
        {onBatal ? (
          <ActionButton tone="success" icon={<Manage />} onClick={() => onKelola(p)}>
            Kelola
          </ActionButton>
        ) : (
          <DetailButton onClick={() => onKelola(p)} />
        )}
        {onUnduh && p.status !== "DIBATALKAN" && jumlahPeserta(p.id) > 0 && (
          <ActionButton tone="info" icon={<Zip />} onClick={() => onUnduh(p)}>
            Unduh
          </ActionButton>
        )}
        {onBatal && p.status !== "DIBATALKAN" && (
          <ActionButton tone="error" icon={<CloseLineIcon />} onClick={() => onBatal(p)}>
            Batalkan
          </ActionButton>
        )}
      </div>
    ),
  },
];
