"use client";
import React from "react";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Select from "@/components/form/Select";
import SearchSelect from "@/components/form/SearchSelect";
import { labelClass } from "@/components/main/common/formStyles";
import type { Permohonan, Training, KelasItem } from "@/lib/mock/types";
import type { SetField } from "./permohonanDefaults";
import KlasifikasiPermohonanFields from "./KlasifikasiPermohonanFields";

interface BuatPermohonanFieldsProps {
  /** Nilai form saat ini */
  f: Permohonan;
  /** Setter satu field form */
  set: SetField;
  /** Daftar pelatihan untuk opsi */
  training: Training[];
  /** Daftar kelas untuk opsi */
  kelasList: KelasItem[];
  /** Mengubah pelatihan sekaligus mengosongkan kelas */
  ubahTraining: (v: string) => void;
}

/** Delapan field utama permohonan (tanpa blok tanggal sesi). */
const BuatPermohonanFields: React.FC<BuatPermohonanFieldsProps> = ({
  f,
  set,
  training,
  kelasList,
  ubahTraining,
}) => {
  const kelas = kelasList.filter((k) => k.trainingId === f.training);
  return (
    <>
      <div>
        <Label className={labelClass}>Pelatihan *</Label>
        <SearchSelect
          options={training.map((t) => ({ value: t.id, label: t.nama }))}
          value={f.training}
          placeholder="Cari pelatihan"
          onChange={ubahTraining}
        />
      </div>
      <div>
        <Label className={labelClass}>Kelas *</Label>
        <Select
          key={f.training}
          options={kelas.map((k) => ({ value: k.id, label: k.nama }))}
          defaultValue={f.kelas}
          placeholder="Pilih"
          onChange={(v) => set("kelas", v)}
        />
      </div>
      <div>
        <Label className={labelClass}>No. permohonan</Label>
        <Input
          value={f.no}
          onChange={(e) => set("no", e.target.value)}
          placeholder="Kosongkan jika tidak ada"
        />
      </div>
      <KlasifikasiPermohonanFields f={f} set={set} />
      <div className="col-span-2">
        <Label className={labelClass}>Lokasi</Label>
        <Input value={f.lokasi} onChange={(e) => set("lokasi", e.target.value)} />
      </div>
      <div>
        <Label className={labelClass}>Status</Label>
        <Select
          options={[
            { value: "AKTIF", label: "Aktif" },
            { value: "DITUNDA", label: "Ditunda" },
          ]}
          defaultValue={f.status}
          onChange={(v) => set("status", v === "DITUNDA" ? "DITUNDA" : "AKTIF")}
        />
      </div>
      <div className="col-span-full">
        <Label htmlFor="permohonan-catatan" className={labelClass}>
          Catatan
        </Label>
        <Input
          id="permohonan-catatan"
          value={f.catatan}
          onChange={(e) => set("catatan", e.target.value)}
        />
      </div>
    </>
  );
};

export default BuatPermohonanFields;
