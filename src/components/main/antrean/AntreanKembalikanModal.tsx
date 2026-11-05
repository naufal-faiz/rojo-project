"use client";
import React from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import type { Pendaftaran } from "@/lib/mock/types";
/** Kelas kotak catatan pengembalian. */
const KELAS_CATATAN = [
  "w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm",
  "text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden",
  "focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900",
  "dark:text-white/90",
].join(" ");

interface AntreanKembalikanModalProps {
  /** Pendaftaran yang dikembalikan; null berarti modal tertutup */
  target: Pendaftaran | null;
  /** Isi catatan pengembalian */
  catatan: string;
  /** Mengubah isi catatan */
  setCatatan: (v: string) => void;
  /** Mengirim pengembalian */
  kirim: () => void;
  /** Menutup modal */
  onClose: () => void;
}

/** Modal pengembalian pendaftaran ke Anggi beserta catatannya. */
const AntreanKembalikanModal: React.FC<AntreanKembalikanModalProps> = ({
  target,
  catatan,
  setCatatan,
  kirim,
  onClose,
}) => (
  <Modal isOpen={!!target} onClose={onClose} className="max-w-[440px] p-6">
    <h3 className="mb-1 text-lg font-semibold text-gray-800 dark:text-white/90">
      Kembalikan ke Anggi
    </h3>
    <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
      {target?.nama}. Tulis dokumen atau data yang perlu diperbaiki.
    </p>
    <textarea
      rows={3}
      value={catatan}
      onChange={(e) => setCatatan(e.target.value)}
      className={KELAS_CATATAN}
    />
    <div className="mt-4 flex justify-end gap-2">
      <Button size="sm" variant="outline" onClick={onClose}>
        Batal
      </Button>
      <Button size="sm" onClick={kirim}>
        Kembalikan
      </Button>
    </div>
  </Modal>
);

export default AntreanKembalikanModal;
