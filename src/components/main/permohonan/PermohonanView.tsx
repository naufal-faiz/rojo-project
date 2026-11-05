"use client";
import React from "react";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import { PlusIcon } from "@/icons";
import type { Permohonan } from "@/lib/mock/types";
import { Buat } from "./BuatPermohonanModal";
import Kelola from "./KelolaModal";
import { permohonanColumns } from "./PermohonanColumns";
import { usePermohonanView } from "./usePermohonanView";

/** Perakit halaman permohonan: header, tabel, dan modal yang terbuka. */
export default function PermohonanView() {
  const {
    data,
    onSearch,
    buat,
    setBuat,
    aktif,
    setKelola,
    batal,
    setBatal,
    jumlahPeserta,
    unduh,
    konfirmasiBatal,
  } = usePermohonanView();
  return (
    <>
      <PageHeader
        title="Permohonan"
        description="Pilih peserta dari antrean, unduh dokumen, dan catat hasil"
        primaryAction={{
          label: "Buat permohonan",
          onClick: () => setBuat(true),
          icon: <PlusIcon className="size-4" />,
        }}
      />
      <DataTable<Permohonan>
        data={data}
        totalItems={data.length}
        totalPages={1}
        currentPage={1}
        onPageChange={() => {}}
        onSearch={onSearch}
        searchPlaceholder="Cari pelatihan, kelas, nomor..."
        columns={permohonanColumns({
          jumlahPeserta,
          onKelola: (p) => setKelola(p.id),
          onUnduh: unduh,
          onBatal: setBatal,
        })}
      />
      {buat && <Buat onClose={() => setBuat(false)} />}
      {aktif && <Kelola p={aktif} onClose={() => setKelola(null)} />}
      <ConfirmDialog
        isOpen={!!batal}
        onClose={() => setBatal(null)}
        title="Batalkan permohonan?"
        message="Semua peserta di permohonan ini kembali ke antrean."
        confirmLabel="Ya, batalkan"
        onConfirm={konfirmasiBatal}
      />
    </>
  );
}
