"use client";
import React from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import BuatPermohonanFields from "./BuatPermohonanFields";
import SesiTanggalFields from "./SesiTanggalFields";
import { usePermohonanForm } from "./usePermohonanForm";

interface BuatProps {
  /** Menutup modal */
  onClose: () => void;
  /** Dipanggil setelah permohonan tersimpan */
  onSaved?: (id: string) => void;
}

/** Cangkang modal buat permohonan. Nama ekspor dipertahankan untuk AntreanView. */
export function Buat({ onClose, onSaved }: BuatProps) {
  const { f, set, ubahTraining, training, kelasList, ...tanggal } = usePermohonanForm(
    onClose,
    onSaved,
  );
  return (
    <Modal isOpen onClose={onClose} className="max-w-[760px] p-5">
      <h3 className="mb-3 pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
        Buat permohonan
      </h3>
      <div className="grid grid-cols-3 gap-x-3 gap-y-2.5">
        <BuatPermohonanFields
          f={f}
          set={set}
          training={training}
          kelasList={kelasList}
          ubahTraining={ubahTraining}
        />
        <SesiTanggalFields sesi={f.sesi} {...tanggal} />
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button size="sm" onClick={tanggal.simpan}>
          Simpan
        </Button>
      </div>
    </Modal>
  );
}
