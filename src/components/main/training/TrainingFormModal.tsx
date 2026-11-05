"use client";
import React from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import KelasFields from "./KelasFields";
import type { Training } from "@/lib/mock/types";
interface TrainingFormModalProps {
  /** Pelatihan yang diedit; "baru" berarti menambah */
  edit: Training | "baru";
  /** Nama pelatihan pada form */
  nama: string;
  /** Mengubah nama pelatihan */
  setNama: (v: string) => void;
  /** Kelas pada form */
  ks: string[];
  /** Isi input kelas baru */
  kBaru: string;
  /** Mengubah isi input kelas baru */
  setKBaru: (v: string) => void;
  /** Menambah kelas */
  tambahK: () => void;
  /** Menghapus kelas */
  hapusK: (k: string) => void;
  /** Menyimpan pelatihan */
  simpan: () => void;
  /** Menutup modal */
  onClose: () => void;
}

/** Cangkang modal tambah/edit pelatihan beserta kelasnya. */
const TrainingFormModal: React.FC<TrainingFormModalProps> = ({
  edit,
  nama,
  setNama,
  ks,
  kBaru,
  setKBaru,
  tambahK,
  hapusK,
  simpan,
  onClose,
}) => (
  <Modal isOpen onClose={onClose} className="max-w-[480px] p-5">
    <h3 className="mb-3 pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
      {edit === "baru" ? "Tambah pelatihan" : "Edit pelatihan"}
    </h3>
    <Label className="mb-1 text-xs">Nama pelatihan *</Label>
    <Input value={nama} onChange={(e) => setNama(e.target.value)} />
    <KelasFields ks={ks} kBaru={kBaru} setKBaru={setKBaru} tambahK={tambahK} hapusK={hapusK} />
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

export default TrainingFormModal;
