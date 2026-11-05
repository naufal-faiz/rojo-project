"use client";
import React from "react";
import Badge from "@/components/ui/badge/Badge";
import ActionButton from "@/components/main/common/ActionButton";
import { EyeIcon } from "@/icons";
import type { Permohonan } from "@/lib/mock/types";
import { formatSesi, statusJadwal } from "@/lib/mock/sesi";

/** Definisi kolom tabel riwayat kegiatan. */
type KolomRiwayat = { header: string; cell: (x: Permohonan) => React.ReactNode };

interface RiwayatColumnsProps {
  /** Jumlah peserta pada satu permohonan */
  jumlahPeserta: (id: string) => number;
  /** Jumlah peserta lulus */
  jumlahLulus: (id: string) => number;
  /** Jumlah scan sertifikat dari peserta lulus */
  jumlahScan: (id: string) => number;
  /** Membuka detail kegiatan */
  onDetail: (x: Permohonan) => void;
}

/** Kolom tabel riwayat kegiatan beserta kolom aksi. */
export const riwayatColumns = ({
  jumlahPeserta,
  jumlahLulus,
  jumlahScan,
  onDetail,
}: RiwayatColumnsProps): KolomRiwayat[] => [
  {
    header: "Pelatihan",
    cell: (x) => (
      <div>
        <div className="text-sm font-medium text-gray-800 dark:text-white/90">{x.training}</div>
        <div className="text-xs text-gray-500">{x.kelas}</div>
      </div>
    ),
  },
  {
    header: "Sesi",
    cell: (x) => (
      <span className="text-sm text-gray-700 dark:text-gray-300">{formatSesi(x.sesi)}</span>
    ),
  },
  { header: "Peserta", cell: (x) => <span className="text-sm">{jumlahPeserta(x.id)}</span> },
  { header: "Lulus", cell: (x) => <span className="text-sm">{jumlahLulus(x.id)}</span> },
  {
    header: "Scan sertifikat",
    cell: (x) => {
      const l = jumlahLulus(x.id);
      const s = jumlahScan(x.id);
      return l ? (
        <Badge size="sm" color={s === l ? "success" : "warning"}>
          {s}/{l}
        </Badge>
      ) : (
        <span className="text-xs text-gray-400">-</span>
      );
    },
  },
  {
    header: "Status",
    cell: (x) => {
      const s = statusJadwal(x);
      return (
        <Badge size="sm" color={s.c}>
          {s.t}
        </Badge>
      );
    },
  },
  {
    header: "Aksi",
    cell: (x) => (
      <ActionButton icon={<EyeIcon />} onClick={() => onDetail(x)}>
        Detail
      </ActionButton>
    ),
  },
];
