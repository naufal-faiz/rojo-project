"use client";
import React from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import KelasFields from "./KelasFields";
import type { BarisPelatihan, DraftKelas } from "@/lib/data/pelatihanTypes";
interface TrainingFormModalProps {
  /** Pelatihan yang diedit; "baru" berarti menambah */
  edit: BarisPelatihan | "baru";
  /** Nama pelatihan pada form */
  nama: string;
  /** Mengubah nama pelatihan */
  setNama: (v: string) => void;
  /** Kelas pada form */
  ks: DraftKelas[];
  setKs: (v: DraftKelas[]) => void;
  /** Isi input kelas baru */
  kBaru: string;
  /** Mengubah isi input kelas baru */
  setKBaru: (v: string) => void;
  /** Menyimpan pelatihan */
  simpan: () => void;
  /** Menutup modal */
  onClose: () => void;
  sibuk: boolean;
}

/** Cangkang modal tambah/edit pelatihan beserta kelasnya. */
const TrainingFormModal: React.FC<TrainingFormModalProps> = ({
  edit,
  nama,
  setNama,
  ks,
  setKs,
  kBaru,
  setKBaru,
  simpan,
  onClose,
  sibuk,
}) => (
  <Modal isOpen onClose={sibuk ? () => {} : onClose} className="max-w-[480px] p-5">
    <h3 className="mb-3 pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
      {edit === "baru" ? "Tambah pelatihan" : "Edit pelatihan"}
    </h3>
    <Label htmlFor="nama-pelatihan" className="mb-1 text-xs">
      Nama pelatihan *
    </Label>
    <Input
      id="nama-pelatihan"
      value={nama}
      onChange={(e) => setNama(e.target.value)}
      disabled={sibuk}
    />
    <KelasFields ks={ks} setKs={setKs} kBaru={kBaru} setKBaru={setKBaru} sibuk={sibuk} />
    <div className="mt-4 flex justify-end gap-2">
      <Button size="sm" variant="outline" onClick={onClose} disabled={sibuk}>
        Batal
      </Button>
      <Button size="sm" onClick={simpan} disabled={sibuk}>
        Simpan
      </Button>
    </div>
  </Modal>
);

export default TrainingFormModal;
