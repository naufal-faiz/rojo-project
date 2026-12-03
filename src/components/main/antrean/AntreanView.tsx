"use client";
import TautanDaftarPendaftaran from "@/components/main/common/TautanDaftarPendaftaran";
import { useIzin } from "@/lib/context/AksesContext";

import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import Form from "@/components/main/pendaftaran/PendaftaranFormModal";
import { Buat } from "@/components/main/permohonan/BuatPermohonanModal";
import { PlusIcon } from "@/icons";
import { useUnduhan } from "@/lib/context/UnduhanContext";
import type { DaftarPeserta } from "@/lib/data/daftarPeserta";
import type { OpsiPelatihan } from "@/lib/data/bacaPermohonan";
import type { Pendaftaran } from "@/lib/mock/types";
import AntreanKembalikanModal from "./AntreanKembalikanModal";
import { antreanColumns } from "./AntreanColumns";
import { useAntrean, type Tab } from "./useAntrean";

const tabAktif = "border-brand-500 text-brand-500";
const tabBiasa = "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400";

export default function AntreanView({
  daftar,
  tab,
  jumlah,
  perusahaan,
  opsi,
}: {
  daftar: DaftarPeserta;
  tab: Tab;
  jumlah: Record<Tab, number>;
  perusahaan: Pendaftaran[];
  opsi: OpsiPelatihan;
}) {
  const kelola = useIzin("kelola_antrean");
  const a = useAntrean(tab, daftar.query);
  const { mulai } = useUnduhan();
  return (
    <>
      <PageHeader
        title="Antrean"
        description="Pendaftaran siap untuk dimasukkan ke permohonan."
        primaryAction={
          kelola
            ? {
                label: "Buat permohonan",
                onClick: () => a.setBuat(true),
                icon: <PlusIcon className="size-4" />,
              }
            : undefined
        }
      />
      <div className="mb-3 flex gap-1 border-b border-gray-200 dark:border-white/10">
        {(["SIAP", "DIKEMBALIKAN"] as const).map((t) => (
          <button
            key={t}
            className={`border-b-2 px-3 py-2 text-sm font-medium ${tab === t ? tabAktif : tabBiasa}`}
            aria-pressed={tab === t}
            onClick={() => a.gantiTab(t)}
          >
            {t === "SIAP" ? "Siap" : "Dikembalikan"} ({jumlah[t]})
          </button>
        ))}
      </div>
      {daftar.pendaftaran && <TautanDaftarPendaftaran halaman="antrean" />}
      <DataTable<Pendaftaran>
        data={daftar.rows}
        totalItems={daftar.totalItems}
        totalPages={daftar.totalPages}
        currentPage={daftar.page}
        onPageChange={a.setPage}
        onSearch={a.onSearch}
        searchValue={daftar.query}
        isLoading={a.memuat}
        searchPlaceholder="Cari nama, NIK, perusahaan..."
        emptyText={tab === "SIAP" ? "Antrean kosong." : "Tidak ada pendaftaran yang dikembalikan."}
        columns={antreanColumns({
          tab,
          onEdit: a.setEdit,
          onKembalikan: a.setTarget,
          onUnduh: (r) => mulai({ tipe: "PESERTA", targetId: r.id }),
        }).filter((kolom) => kelola || kolom.header !== "Aksi")}
      />
      {a.buat && (
        <Buat
          opsi={opsi}
          onClose={() => a.setBuat(false)}
          onSaved={(id) => a.router.push(`/permohonan?kelola=${id}`)}
        />
      )}
      {a.edit && <Form initial={a.edit} perusahaan={perusahaan} onClose={() => a.setEdit(null)} />}
      <AntreanKembalikanModal
        target={a.target}
        catatan={a.catatan}
        setCatatan={a.setCatatan}
        kirim={a.kirim}
        onClose={a.tutup}
        sibuk={a.sibuk}
      />
      {a.sesiHabis && <SesiHabisDialog />}
    </>
  );
}
