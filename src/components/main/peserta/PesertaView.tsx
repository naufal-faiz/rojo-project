"use client";
import React from "react";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import { PlusIcon } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import Detail from "./PesertaDetailModal";
import { pesertaColumns } from "./PesertaColumns";
import { usePesertaView } from "./usePesertaView";

/** Perakit halaman master peserta: header, tabel, modal detail, dan konfirmasi. */
export default function PesertaView() {
  const {
    data,
    filtered,
    page,
    setPage,
    totalPages,
    onSearch,
    edit,
    setEdit,
    tambah,
    setTambah,
    hapus,
    setHapus,
    jumlahPelatihan,
    coba,
    konfirmasiHapus,
  } = usePesertaView();
  return (
    <>
      <PageHeader
        title="Peserta"
        description="Master peserta. Dokumen diunggah saat pendaftaran"
        primaryAction={{
          label: "Tambah peserta",
          onClick: () => setTambah(true),
          icon: <PlusIcon className="size-4" />,
        }}
      />
      <DataTable<Pendaftaran>
        data={data}
        totalItems={filtered.length}
        totalPages={totalPages}
        currentPage={page}
        onPageChange={setPage}
        onSearch={onSearch}
        searchPlaceholder="Cari nama, NIK, perusahaan..."
        columns={pesertaColumns({
          jumlahPelatihan,
          onDetail: (m) => setEdit(m),
          onHapus: coba,
        })}
      />
      {edit && <Detail m={edit} onClose={() => setEdit(null)} />}
      {tambah && <Detail m={null} onClose={() => setTambah(false)} />}
      <ConfirmDialog
        isOpen={!!hapus}
        onClose={() => setHapus(null)}
        title="Hapus peserta?"
        message={
          `${hapus?.nama} dan semua pendaftarannya yang belum dipakai akan dihapus, ` +
          "termasuk file dokumennya."
        }
        confirmLabel="Ya, hapus"
        onConfirm={konfirmasiHapus}
      />
    </>
  );
}
