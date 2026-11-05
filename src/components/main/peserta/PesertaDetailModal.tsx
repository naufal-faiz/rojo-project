"use client";
import React from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import PesertaDetailFields from "./PesertaDetailFields";
import { usePesertaDetail } from "./usePesertaDetail";
import type { Pendaftaran } from "@/lib/mock/types";
import { HASIL } from "@/lib/mock/constants";
import { label } from "@/lib/mock/pendaftaranHelpers";
import { formatSesi } from "@/lib/mock/sesi";
/** Kelas daftar riwayat pelatihan pada modal detail. */
const KELAS_RIWAYAT = [
  "max-h-[340px] divide-y divide-gray-100 overflow-y-auto rounded-xl",
  "border border-gray-200 dark:divide-white/5 dark:border-white/10",
].join(" ");

interface DetailProps {
  /** Peserta yang dibuka; null berarti menambah peserta baru */
  m: Pendaftaran | null;
  /** Menutup modal */
  onClose: () => void;
}

/** Cangkang modal detail peserta: data, lokasi kerja, dan riwayat pelatihan. */
const Detail: React.FC<DetailProps> = ({ m: mm, onClose }) => {
  const { m, baruMode, f, setF, perusahaan, pilihPerusahaan, riwayat, permohonan, simpan } =
    usePesertaDetail(mm, onClose);
  return (
    <Modal isOpen onClose={onClose} className="max-w-[820px] p-5">
      <h3 className="mb-3 pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
        {baruMode ? "Tambah peserta" : `Data peserta · ${m.nik}`}
      </h3>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_260px]">
        <PesertaDetailFields
          f={f}
          setF={setF}
          baruMode={baruMode}
          perusahaan={perusahaan}
          pilihPerusahaan={pilihPerusahaan}
        />
        <div>
          <p className="mb-1 text-xs font-medium text-gray-700 dark:text-gray-300">
            Riwayat pelatihan
          </p>
          <ul className={KELAS_RIWAYAT}>
            {riwayat.length === 0 && (
              <li className="p-4 text-center text-sm text-gray-500">
                Belum pernah mengikuti pelatihan.
              </li>
            )}
            {riwayat.map((r) => {
              const p = permohonan.find((x) => x.id === r.permohonanId);
              return (
                <li key={r.id} className="px-3 py-2">
                  <p className="text-sm text-gray-800 dark:text-white/90">
                    {p?.training} · {p?.kelas}
                  </p>
                  <p className="text-xs text-gray-500">
                    {p ? formatSesi(p.sesi) : "-"} · {label(r)}
                  </p>
                  {r.hasil && (
                    <Badge size="sm" color={r.hasil === "LULUS" ? "success" : "warning"}>
                      {HASIL.find((h) => h.value === r.hasil)?.label}
                    </Badge>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-gray-500">Dokumen diubah lewat halaman Pendaftaran.</p>
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button size="sm" onClick={simpan}>
          Simpan
        </Button>
      </div>
    </Modal>
  );
};

export default Detail;
