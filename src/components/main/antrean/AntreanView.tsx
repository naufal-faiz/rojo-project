"use client";
import React from "react";
import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import { Buat } from "@/components/main/permohonan/BuatPermohonanModal";
import { PlusIcon } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import AntreanKembalikanModal from "./AntreanKembalikanModal";
import { antreanColumns } from "./AntreanColumns";
import { useAntrean, Tab } from "./useAntrean";

/** Kelas dasar tombol tab antrean. */
const KELAS_TAB = "border-b-2 px-3 py-2 text-sm font-medium ";
/** Kelas tombol tab yang sedang aktif. */
const KELAS_TAB_AKTIF = "border-brand-500 text-brand-500";
/** Kelas tombol tab yang tidak aktif. */
const KELAS_TAB_NONAKTIF =
  "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400";

/** Perakit halaman antrean: header, tab, tabel, dan dua modal. */
export default function AntreanView() {
  const {
    data,
    filtered,
    page,
    setPage,
    totalPages,
    onSearch,
    buat,
    setBuat,
    tab,
    gantiTab,
    target,
    setTarget,
    catatan,
    setCatatan,
    count,
    kirim,
    unduh,
    router,
  } = useAntrean();
  const tabCls = (t: Tab) => KELAS_TAB + (tab === t ? KELAS_TAB_AKTIF : KELAS_TAB_NONAKTIF);
  return (
    <>
      <PageHeader
        title="Antrean"
        description="Pendaftaran yang sudah siap dan belum masuk permohonan"
        primaryAction={{
          label: "Buat permohonan",
          onClick: () => setBuat(true),
          icon: <PlusIcon className="size-4" />,
        }}
      />
      <div className="mb-3 flex gap-1 border-b border-gray-200 dark:border-white/10">
        {(["SIAP", "DIKEMBALIKAN"] as Tab[]).map((t) => (
          <button key={t} className={tabCls(t)} onClick={() => gantiTab(t)}>
            {t === "SIAP" ? "Siap" : "Dikembalikan"} ({count(t)})
          </button>
        ))}
      </div>
      <DataTable<Pendaftaran>
        data={data}
        totalItems={filtered.length}
        totalPages={totalPages}
        currentPage={page}
        onPageChange={setPage}
        onSearch={onSearch}
        searchPlaceholder="Cari nama, NIK, perusahaan..."
        emptyText={tab === "SIAP" ? "Antrean kosong." : "Tidak ada pendaftaran yang dikembalikan."}
        columns={antreanColumns({
          tab,
          onUnduh: unduh,
          onKembalikan: (r) => setTarget(r),
        })}
      />
      {buat && (
        <Buat
          onClose={() => setBuat(false)}
          onSaved={(id) => router.push(`/permohonan?kelola=${id}`)}
        />
      )}
      <AntreanKembalikanModal
        target={target}
        catatan={catatan}
        setCatatan={setCatatan}
        kirim={kirim}
        onClose={() => setTarget(null)}
      />
    </>
  );
}
