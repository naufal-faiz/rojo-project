"use client";
import React from "react";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { PlusIcon } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import type { DaftarPeserta } from "@/lib/data/daftarPeserta";
import Detail from "./PesertaDetailModal";
import { pesertaColumns } from "./PesertaColumns";
import { usePesertaView } from "./usePesertaView";

/** Perakit halaman master peserta: header, tabel, modal detail, dan konfirmasi. */
export default function PesertaView({
  daftar,
  perusahaan,
}: {
  daftar: DaftarPeserta;
  perusahaan: Pendaftaran[];
}) {
  const {
    setPage,
    onSearch,
    memuat,
    edit,
    setEdit,
    hapus,
    setHapus,
    konfirmasiHapus,
    sesiHabis,
    sibuk,
  } = usePesertaView(daftar.query);
  return (
    <>
      <PageHeader
        title="Peserta"
        description="Master peserta. Dokumen diunggah saat pendaftaran"
        primaryAction={{
          label: "Tambah peserta",
          onClick: () => setEdit("baru"),
          icon: <PlusIcon className="size-4" />,
        }}
      />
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
        columns={pesertaColumns({
          jumlahPelatihan: (nik) =>
            daftar.rows.find((row) => row.nik === nik)?.jumlahPelatihan ?? 0,
          onDetail: (m) => setEdit(m),
          onHapus: setHapus,
        })}
      />
      {edit && (
        <Detail
          m={edit === "baru" ? null : edit}
          perusahaan={perusahaan}
          onClose={() => setEdit(null)}
        />
      )}
      <ConfirmDialog
        isOpen={!!hapus}
        onClose={() => setHapus(null)}
        title="Hapus peserta?"
        message={`${hapus?.nama} dapat dihapus jika sudah tidak memiliki pendaftaran atau dokumen aktif.`}
        confirmLabel="Ya, hapus"
        onConfirm={konfirmasiHapus}
        isLoading={sibuk}
      />
      {sesiHabis && <SesiHabisDialog />}
    </>
  );
}
