"use client";

import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import type { BarisPermohonan, OpsiPelatihan } from "@/lib/data/bacaPermohonan";
import BuatPermohonanFields from "./BuatPermohonanFields";
import SesiTanggalFields from "./SesiTanggalFields";
import { usePermohonanForm } from "./usePermohonanForm";

interface BuatProps {
  opsi: OpsiPelatihan;
  initial?: BarisPermohonan;
  onClose: () => void;
  onSaved?: (id: string) => void;
}

export function Buat({ opsi, initial, onClose, onSaved }: BuatProps) {
  const { f, set, ubahTraining, tanggal, simpan, sibuk, sesiHabis } = usePermohonanForm(
    initial,
    onClose,
    onSaved,
  );
  if (sesiHabis) return <SesiHabisDialog />;
  return (
    <Modal
      isOpen
      onClose={() => {
        if (!sibuk) onClose();
      }}
      className="max-w-[760px] p-5"
    >
      <h3 className="mb-3 pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
        {initial ? "Edit permohonan" : "Buat permohonan"}
      </h3>
      <fieldset disabled={sibuk} className="grid grid-cols-2 gap-x-3 gap-y-2.5 sm:grid-cols-3">
        <BuatPermohonanFields f={f} set={set} {...opsi} ubahTraining={ubahTraining} />
        <SesiTanggalFields sesi={f.sesi} {...tanggal} />
      </fieldset>
      <div className="mt-4 flex justify-end gap-2">
        <Button size="sm" variant="outline" disabled={sibuk} onClick={onClose}>
          Batal
        </Button>
        <Button size="sm" disabled={sibuk} onClick={simpan}>
          Simpan
        </Button>
      </div>
    </Modal>
  );
}
