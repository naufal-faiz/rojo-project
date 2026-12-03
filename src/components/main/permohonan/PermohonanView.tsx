"use client";
import { useIzin } from "@/lib/context/AksesContext";

import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import { PlusIcon } from "@/icons";
import { useUnduhan } from "@/lib/context/UnduhanContext";
import type { BarisPermohonan, DaftarPermohonan, OpsiPelatihan } from "@/lib/data/bacaPermohonan";
import type { PesertaPermohonan } from "@/lib/data/bacaPesertaPermohonan";
import { Buat } from "./BuatPermohonanModal";
import Kelola from "./KelolaModal";
import { permohonanColumns } from "./PermohonanColumns";
import { usePermohonanView } from "./usePermohonanView";

export default function PermohonanView({
  daftar,
  opsi,
  detail,
}: {
  daftar: DaftarPermohonan;
  opsi: OpsiPelatihan;
  detail: PesertaPermohonan | null;
}) {
  const kelola = useIzin("kelola_permohonan");
  const p = usePermohonanView(daftar);
  const { mulai } = useUnduhan();
  const aktif = daftar.aktif;
  return (
    <>
      <PageHeader
        title="Permohonan"
        description="Atur sesi pelatihan dan pilih peserta dari antrean."
        primaryAction={
          kelola
            ? {
                label: "Buat permohonan",
                onClick: () => p.setBuat(true),
                icon: <PlusIcon className="size-4" />,
              }
            : undefined
        }
      />
      <DataTable<BarisPermohonan>
        data={daftar.rows}
        totalItems={daftar.totalItems}
        totalPages={daftar.totalPages}
        currentPage={daftar.page}
        onPageChange={p.setPage}
        onSearch={p.onSearch}
        searchValue={daftar.query}
        isLoading={p.memuat}
        searchPlaceholder="Cari pelatihan, kelas, nomor..."
        columns={permohonanColumns({
          jumlahPeserta: (id) => daftar.rows.find((r) => r.id === id)?.jumlah ?? 0,
          onKelola: (row) => p.setKelola(row.id),
          onBatal: kelola ? p.setBatal : undefined,
          onUnduh: kelola ? (row) => mulai({ tipe: "PERMOHONAN", targetId: row.id }) : undefined,
        })}
      />
      {p.buat && <Buat opsi={opsi} onClose={() => p.setBuat(false)} onSaved={p.setKelola} />}
      {aktif && detail && !p.edit && (
        <Kelola
          key={aktif.id}
          p={aktif}
          detail={detail}
          onClose={() => p.setKelola(null)}
          onEdit={kelola ? () => p.setEdit(true) : undefined}
        />
      )}
      {aktif && p.edit && <Buat opsi={opsi} initial={aktif} onClose={() => p.setEdit(false)} />}
      <ConfirmDialog
        isOpen={!!p.batal}
        onClose={() => p.setBatal(null)}
        title="Batalkan permohonan?"
        message="Semua peserta di permohonan ini kembali ke antrean."
        confirmLabel="Ya, batalkan"
        onConfirm={p.konfirmasiBatal}
        isLoading={p.sibuk}
      />
      {p.sesiHabis && <SesiHabisDialog />}
    </>
  );
}
