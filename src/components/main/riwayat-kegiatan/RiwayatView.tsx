"use client";
import React from "react";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import type { Permohonan } from "@/lib/mock/types";
import RiwayatDetailModal from "./RiwayatDetailModal";
import { riwayatColumns } from "./RiwayatColumns";
import { useRiwayat } from "./useRiwayat";

/** Perakit halaman riwayat kegiatan: header, tabel, detail, dan konfirmasi ganti. */
export default function RiwayatView() {
  const {
    riwayat,
    dari,
    p,
    setAktif,
    ganti,
    setGanti,
    unggah,
    update,
    onSearch,
    konfirmasiGanti,
    jumlahPeserta,
    jumlahLulus,
    jumlahScan,
  } = useRiwayat();
  return (
    <>
      <PageHeader
        title="Riwayat Kegiatan"
        description="Permohonan yang sudah selesai atau dibatalkan, beserta hasil dan sertifikat peserta"
      />
      <DataTable<Permohonan>
        data={riwayat}
        totalItems={riwayat.length}
        totalPages={1}
        currentPage={1}
        onPageChange={() => {}}
        onSearch={onSearch}
        searchPlaceholder="Cari pelatihan, kelas, nomor..."
        columns={riwayatColumns({
          jumlahPeserta,
          jumlahLulus,
          jumlahScan,
          onDetail: (x) => setAktif(x.id),
        })}
      />
      {p && (
        <RiwayatDetailModal
          p={p}
          peserta={dari(p.id)}
          update={update}
          unggah={unggah}
          onClose={() => setAktif(null)}
        />
      )}
      <ConfirmDialog
        isOpen={!!ganti}
        onClose={() => setGanti(null)}
        variant="warning"
        title="Ganti sertifikat?"
        message="Scan sertifikat lama akan dihapus dan digantikan file baru."
        confirmLabel="Ya, ganti"
        onConfirm={konfirmasiGanti}
      />
    </>
  );
}
