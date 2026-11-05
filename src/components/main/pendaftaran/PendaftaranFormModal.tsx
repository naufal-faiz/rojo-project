"use client";
import React from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import PendaftaranDataDiriFields from "./PendaftaranDataDiriFields";
import PendaftaranPerusahaanFields from "./PendaftaranPerusahaanFields";
import PendaftaranDokumenFields from "./PendaftaranDokumenFields";
import { usePendaftaranForm } from "./usePendaftaranForm";
import type { Pendaftaran } from "@/lib/mock/types";
interface FormProps {
  /** Pendaftaran yang diedit; null berarti peserta baru */
  initial: Pendaftaran | null;
  /** Menutup modal */
  onClose: () => void;
}

/** Cangkang modal form pendaftaran: data diri, perusahaan, dan dokumen. */
const Form: React.FC<FormProps> = ({ initial, onClose }) => {
  const {
    f,
    set,
    pending,
    isDepot,
    ganti,
    setGanti,
    ulang,
    saran,
    nikDup,
    perusahaan,
    pilihPerusahaan,
    pilih,
    pilihFile,
    batalkanGanti,
    toggleDepot,
    ubahDepot,
    simpan,
    final,
  } = usePendaftaranForm(initial, onClose);
  const pesanGanti =
    `${Object.keys(pending).length} dokumen lama akan dihapus dan digantikan file baru. ` +
    "Tindakan ini tidak dapat dibatalkan.";
  return (
    <Modal isOpen onClose={onClose} className="max-w-[900px] p-5">
      <h3 className="mb-3 pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
        {initial ? "Edit pendaftaran" : "Daftarkan peserta"}
      </h3>
      <div className="grid grid-cols-1 gap-x-5 gap-y-2.5 lg:grid-cols-[1fr_300px]">
        <div className="grid grid-cols-2 content-start gap-x-3 gap-y-2.5">
          <PendaftaranDataDiriFields
            f={f}
            set={set}
            saran={saran}
            pilih={pilih}
            ulang={ulang}
            initial={initial}
            nikDup={nikDup}
          />
          <PendaftaranPerusahaanFields
            f={f}
            set={set}
            isDepot={isDepot}
            toggleDepot={toggleDepot}
            ubahDepot={ubahDepot}
            perusahaan={perusahaan}
            pilihPerusahaan={pilihPerusahaan}
          />
        </div>
        <PendaftaranDokumenFields
          dok={f.dok}
          pending={pending}
          pilihFile={pilihFile}
          batalkanGanti={batalkanGanti}
        />
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button size="sm" onClick={simpan}>
          Simpan
        </Button>
      </div>
      <ConfirmDialog
        isOpen={ganti}
        onClose={() => setGanti(false)}
        onConfirm={() => {
          setGanti(false);
          final();
        }}
        title="Ganti dokumen?"
        message={pesanGanti}
        confirmLabel="Ya, ganti"
        variant="warning"
      />
    </Modal>
  );
};

export default Form;
