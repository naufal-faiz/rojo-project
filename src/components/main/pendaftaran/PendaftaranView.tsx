"use client";
import React from "react";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import { PlusIcon } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import Form from "./PendaftaranFormModal";
import { pendaftaranColumns } from "./PendaftaranColumns";
import { usePendaftaranView } from "./usePendaftaranView";

/** Pesan konfirmasi sebelum pendaftaran ditandai lengkap. */
const PESAN_LENGKAP =
  "Pastikan nama sesuai KTP, foto terbaca jelas, ijazah sesuai syarat, " +
  "surat kerja masih berlaku, dan pakta integritas sudah ditandatangani.";

/** Perakit halaman pendaftaran: header, tabel, form, dan konfirmasi. */
export default function PendaftaranView() {
  const {
    data,
    filtered,
    page,
    setPage,
    totalPages,
    onSearch,
    edit,
    setEdit,
    lengkapId,
    setLengkapId,
    hapusId,
    setHapusId,
    tandai,
    konfirmasiLengkap,
    konfirmasiHapus,
  } = usePendaftaranView();
  return (
    <>
      <PageHeader
        title="Pendaftaran"
        description="Data dan dokumen peserta sebelum masuk permohonan"
        primaryAction={{
          label: "Daftarkan peserta",
          onClick: () => setEdit("baru"),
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
        columns={pendaftaranColumns({
          onEdit: (r) => setEdit(r),
          onHapus: (r) => setHapusId(r.id),
          onLengkap: tandai,
        })}
      />
      {edit && <Form initial={edit === "baru" ? null : edit} onClose={() => setEdit(null)} />}
      <ConfirmDialog
        isOpen={!!lengkapId}
        onClose={() => setLengkapId(null)}
        variant="primary"
        title="Tandai lengkap?"
        confirmLabel="Ya, sudah dicek"
        message={PESAN_LENGKAP}
        onConfirm={konfirmasiLengkap}
      />
      <ConfirmDialog
        isOpen={!!hapusId}
        onClose={() => setHapusId(null)}
        title="Hapus pendaftaran?"
        message="Pendaftaran ini dihapus dari daftar. Data master peserta tidak ikut terhapus."
        onConfirm={konfirmasiHapus}
      />
    </>
  );
}
