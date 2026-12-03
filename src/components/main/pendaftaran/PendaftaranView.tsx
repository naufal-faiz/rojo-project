"use client";
import React from "react";
import TautanDaftarPendaftaran from "@/components/main/common/TautanDaftarPendaftaran";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { PlusIcon } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import type { DaftarPeserta } from "@/lib/data/daftarPeserta";
import Form from "./PendaftaranFormModal";
import { pendaftaranColumns } from "./PendaftaranColumns";
import { usePendaftaranView } from "./usePendaftaranView";
import { useIzin } from "@/lib/context/AksesContext";

/** Pesan konfirmasi sebelum pendaftaran ditandai lengkap. */
const PESAN_LENGKAP =
  "Pastikan nama sesuai KTP, foto terbaca jelas, ijazah sesuai syarat, " +
  "surat kerja masih berlaku, dan pakta integritas sudah ditandatangani.";

/** Perakit halaman pendaftaran: header, tabel, form, dan konfirmasi. */
export default function PendaftaranView({
  daftar,
  perusahaan,
}: {
  daftar: DaftarPeserta;
  perusahaan: Pendaftaran[];
}) {
  const bolehKirim = useIzin("kirim_pendaftaran");
  const {
    setPage,
    onSearch,
    memuat,
    edit,
    setEdit,
    lengkapId,
    setLengkapId,
    hapusId,
    setHapusId,
    konfirmasiLengkap,
    konfirmasiHapus,
    sesiHabis,
    sibuk,
  } = usePendaftaranView(daftar.query);
  return (
    <>
      <PageHeader
        title="Pendaftaran"
        description="Data dan dokumen peserta sebelum masuk permohonan"
        primaryAction={
          bolehKirim
            ? {
                label: "Daftarkan peserta",
                onClick: () => setEdit("baru"),
                icon: <PlusIcon className="size-4" />,
              }
            : undefined
        }
      />
      {daftar.pendaftaran && <TautanDaftarPendaftaran halaman="pendaftaran" />}
      <DataTable<Pendaftaran>
        data={daftar.rows}
        totalItems={daftar.totalItems}
        totalPages={daftar.totalPages}
        currentPage={daftar.page}
        searchValue={daftar.query}
        isLoading={memuat}
        onPageChange={setPage}
        onSearch={onSearch}
        searchPlaceholder="Cari nama, NIK, perusahaan..."
        columns={pendaftaranColumns({
          onEdit: (r) => setEdit(r),
          onHapus: (r) => setHapusId(r.id),
          onLengkap: bolehKirim ? (r) => setLengkapId(r.id) : undefined,
        })}
      />
      {edit && (
        <Form
          initial={edit === "baru" ? null : edit}
          perusahaan={perusahaan}
          onClose={() => setEdit(null)}
        />
      )}
      <ConfirmDialog
        isOpen={!!lengkapId}
        onClose={() => setLengkapId(null)}
        variant="primary"
        title="Tandai lengkap?"
        confirmLabel="Ya, sudah dicek"
        message={PESAN_LENGKAP}
        onConfirm={konfirmasiLengkap}
        isLoading={sibuk}
      />
      <ConfirmDialog
        isOpen={!!hapusId}
        onClose={() => setHapusId(null)}
        title="Hapus pendaftaran?"
        message="Pendaftaran ini dihapus dari daftar. Data master peserta tidak ikut terhapus."
        onConfirm={konfirmasiHapus}
        isLoading={sibuk}
      />
      {sesiHabis && <SesiHabisDialog />}
    </>
  );
}
