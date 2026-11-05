"use client";
import React from "react";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { labelClass } from "@/components/main/common/formStyles";
import type { Pendaftaran } from "@/lib/mock/types";
interface PesertaLokasiFieldsProps {
  /** Nilai form saat ini */
  f: Pendaftaran;
  /** Setter satu field form */
  setF: React.Dispatch<React.SetStateAction<Pendaftaran>>;
  /** Daftar perusahaan yang sudah pernah dipakai */
  perusahaan: Pendaftaran[];
}

/** Blok lokasi kerja peserta: depot / cabang dan alamatnya. */
const PesertaLokasiFields: React.FC<PesertaLokasiFieldsProps> = ({ f, setF, perusahaan }) => {
  const ubahDepot = (v: string) =>
    setF((s) => ({
      ...s,
      depot: v,
      alamatUsaha:
        perusahaan.find(
          (r) => r.perusahaan === s.perusahaan && r.depot.toLowerCase() === v.toLowerCase(),
        )?.alamatUsaha ?? null,
    }));
  return (
    <div className="col-span-2 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-gray-100 pt-2.5 dark:border-white/5">
      <p className="col-span-2 text-xs font-medium text-gray-500 dark:text-gray-400">
        Lokasi perusahaan tempat peserta bekerja
      </p>
      <div className="col-span-2">
        <Label className={labelClass}>Nama depot / cabang (opsional)</Label>
        <Input
          value={f.depot}
          placeholder="Kosongkan untuk kantor pusat"
          onChange={(e) => ubahDepot(e.target.value)}
        />
      </div>
      <div className="col-span-2">
        <Label className={labelClass}>
          {f.depot ? "Alamat depot / cabang (opsional)" : "Alamat perusahaan (opsional)"}
        </Label>
        <Input
          value={f.alamatUsaha ?? ""}
          placeholder="Boleh dikosongkan"
          onChange={(e) => setF((s) => ({ ...s, alamatUsaha: e.target.value }))}
        />
      </div>
    </div>
  );
};

export default PesertaLokasiFields;
