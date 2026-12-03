"use client";
import React from "react";
import ActionButton from "@/components/main/common/ActionButton";
import DetailButton from "@/components/main/common/DetailButton";
import { TrashBinIcon } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import { label } from "@/lib/mock/pendaftaranHelpers";

/** Definisi kolom tabel peserta. */
type KolomPeserta = { header: string; cell: (m: Pendaftaran) => React.ReactNode };

interface PesertaColumnsProps {
  /** Jumlah pelatihan yang pernah diikuti satu peserta */
  jumlahPelatihan: (nik: string) => number;
  /** Membuka detail peserta */
  onDetail: (m: Pendaftaran) => void;
  /** Meminta konfirmasi hapus peserta */
  onHapus?: (m: Pendaftaran) => void;
}

/** Kolom tabel master peserta beserta kolom aksi. */
export const pesertaColumns = ({
  jumlahPelatihan,
  onDetail,
  onHapus,
}: PesertaColumnsProps): KolomPeserta[] => [
  {
    header: "Peserta",
    cell: (m) => (
      <div>
        <div className="text-sm font-medium text-gray-800 dark:text-white/90">{m.nama}</div>
        <div className="text-xs text-gray-500">{m.nik}</div>
      </div>
    ),
  },
  {
    header: "Tempat, tgl lahir",
    cell: (m) => (
      <span className="text-sm text-gray-700 dark:text-gray-300">
        {m.tempatLahir}, {m.tglLahir}
      </span>
    ),
  },
  {
    header: "Perusahaan",
    cell: (m) => <span className="text-sm text-gray-700 dark:text-gray-300">{label(m)}</span>,
  },
  { header: "Pelatihan", cell: (m) => <span className="text-sm">{jumlahPelatihan(m.nik)}x</span> },
  {
    header: "Aksi",
    cell: (m) => (
      <div className="flex flex-wrap gap-2">
        <DetailButton onClick={() => onDetail(m)} />
        {onHapus && (
          <ActionButton tone="error" icon={<TrashBinIcon />} onClick={() => onHapus(m)}>
            Hapus
          </ActionButton>
        )}
      </div>
    ),
  },
];
