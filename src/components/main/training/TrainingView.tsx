"use client";
import { useIzin } from "@/lib/context/AksesContext";

import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import { PlusIcon } from "@/icons";
import type { BarisPelatihan, DaftarPelatihan } from "@/lib/data/pelatihanTypes";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import TrainingFormModal from "./TrainingFormModal";
import { trainingColumns } from "./TrainingColumns";
import { useTrainingView } from "./useTrainingView";

export default function TrainingView({ daftar }: { daftar: DaftarPelatihan }) {
  const kelola = useIzin("kelola_pelatihan");
  const view = useTrainingView();
  const router = useRouter();
  const [memuat, muat] = useTransition();

  const ubahDaftar = (query: string, page: number) => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim().slice(0, 100));
    if (page > 1) params.set("page", String(page));
    muat(() => router.replace(`/master/training?${params}`, { scroll: false }));
  };

  return (
    <>
      <PageHeader
        title="Pelatihan"
        description="Jenis pelatihan beserta kelasnya."
        primaryAction={
          kelola
            ? {
                label: "Tambah pelatihan",
                onClick: () => view.buka("baru"),
                icon: <PlusIcon className="size-4" />,
              }
            : undefined
        }
      />
      <DataTable<BarisPelatihan>
        data={daftar.rows}
        totalItems={daftar.totalItems}
        totalPages={daftar.totalPages}
        currentPage={daftar.page}
        onPageChange={(page) => {
          if (!memuat) ubahDaftar(daftar.query, page);
        }}
        onSearch={(query) => ubahDaftar(query, 1)}
        searchValue={daftar.query}
        isLoading={memuat}
        searchPlaceholder="Cari pelatihan atau kelas..."
        columns={trainingColumns({
          kelasDari: (row) => row.kelas,
          onEdit: view.buka,
          onHapus: view.setHapus,
        }).filter((kolom) => kelola || kolom.header !== "Aksi")}
      />
      {view.edit && !view.konfirmasiKelas && (
        <TrainingFormModal
          edit={view.edit}
          nama={view.nama}
          setNama={view.setNama}
          ks={view.ks}
          setKs={view.setKs}
          kBaru={view.kBaru}
          setKBaru={view.setKBaru}
          simpan={view.mintaSimpan}
          onClose={view.tutupForm}
          sibuk={view.sibuk}
        />
      )}
      <ConfirmDialog
        isOpen={!!view.hapus}
        onClose={() => view.setHapus(null)}
        title="Hapus pelatihan?"
        message={`${view.hapus?.nama} akan dihapus jika sudah tidak memiliki kelas aktif.`}
        confirmLabel="Ya, hapus"
        onConfirm={view.konfirmasiHapus}
        isLoading={view.sibuk}
      />
      <ConfirmDialog
        isOpen={view.konfirmasiKelas}
        onClose={() => view.setKonfirmasiKelas(false)}
        title="Hapus kelas?"
        message="Kelas yang dikeluarkan dari form akan dihapus saat perubahan disimpan."
        confirmLabel="Simpan perubahan"
        onConfirm={view.simpan}
        isLoading={view.sibuk}
      />
      {view.sesiHabis && <SesiHabisDialog />}
    </>
  );
}
