"use client";
import React from "react";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import { PlusIcon } from "@/icons";
import type { Training } from "@/lib/mock/types";
import TrainingFormModal from "./TrainingFormModal";
import { trainingColumns } from "./TrainingColumns";
import { useTrainingView } from "./useTrainingView";

/** Perakit halaman pelatihan: header, tabel, form, dan konfirmasi hapus. */
export default function TrainingView() {
  const {
    data,
    filtered,
    page,
    setPage,
    totalPages,
    onSearch,
    edit,
    hapus,
    setHapus,
    nama,
    setNama,
    ks,
    kBaru,
    setKBaru,
    tambahK,
    hapusK,
    buka,
    simpan,
    coba,
    konfirmasiHapus,
    kelasDari,
    tutupForm,
  } = useTrainingView();
  return (
    <>
      <PageHeader
        title="Pelatihan"
        description="Jenis pelatihan beserta kelasnya. Anggi dan Aurel bisa menambah"
        primaryAction={{
          label: "Tambah pelatihan",
          onClick: () => buka("baru"),
          icon: <PlusIcon className="size-4" />,
        }}
      />
      <DataTable<Training>
        data={data}
        totalItems={filtered.length}
        totalPages={totalPages}
        currentPage={page}
        onPageChange={setPage}
        onSearch={onSearch}
        searchPlaceholder="Cari pelatihan atau kelas..."
        columns={trainingColumns({ kelasDari, onEdit: buka, onHapus: coba })}
      />
      {edit && (
        <TrainingFormModal
          edit={edit}
          nama={nama}
          setNama={setNama}
          ks={ks}
          kBaru={kBaru}
          setKBaru={setKBaru}
          tambahK={tambahK}
          hapusK={hapusK}
          simpan={simpan}
          onClose={tutupForm}
        />
      )}
      <ConfirmDialog
        isOpen={!!hapus}
        onClose={() => setHapus(null)}
        title="Hapus pelatihan?"
        message={`${hapus?.nama} beserta semua kelasnya dihapus dari master.`}
        confirmLabel="Ya, hapus"
        onConfirm={konfirmasiHapus}
      />
    </>
  );
}
