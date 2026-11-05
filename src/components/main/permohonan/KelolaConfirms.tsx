"use client";
import React from "react";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import type { Pendaftaran, Dok } from "@/lib/mock/types";
interface KelolaConfirmsProps {
  /** Peserta yang sedang dikonfirmasi untuk dikeluarkan */
  out: Pendaftaran | null;
  /** Menutup konfirmasi keluarkan */
  tutupOut: () => void;
  /** Sertifikat pengganti yang menunggu konfirmasi */
  ganti: { id: string; dok: Dok } | null;
  /** Menutup konfirmasi ganti sertifikat */
  tutupGanti: () => void;
  /** Menjalankan pengeluaran peserta */
  konfirmasiKeluar: () => void;
  /** Menjalankan penggantian sertifikat */
  konfirmasiGanti: () => void;
}

/** Dua dialog konfirmasi modal kelola: keluarkan peserta dan ganti sertifikat. */
const KelolaConfirms: React.FC<KelolaConfirmsProps> = ({
  out,
  tutupOut,
  ganti,
  tutupGanti,
  konfirmasiKeluar,
  konfirmasiGanti,
}) => (
  <>
    <ConfirmDialog
      isOpen={!!out}
      onClose={tutupOut}
      variant="warning"
      title="Keluarkan peserta?"
      message={`${out?.nama} kembali ke antrean dan hasilnya dikosongkan.`}
      confirmLabel="Ya, keluarkan"
      onConfirm={konfirmasiKeluar}
    />
    <ConfirmDialog
      isOpen={!!ganti}
      onClose={tutupGanti}
      variant="warning"
      title="Ganti sertifikat?"
      message="Scan sertifikat lama akan dihapus dan digantikan file baru."
      confirmLabel="Ya, ganti"
      onConfirm={konfirmasiGanti}
    />
  </>
);

export default KelolaConfirms;
