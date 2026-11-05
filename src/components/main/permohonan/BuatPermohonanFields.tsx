"use client";
import React from "react";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Select from "@/components/form/Select";
import SearchSelect from "@/components/form/SearchSelect";
import { labelClass } from "@/components/main/common/formStyles";
import { toOptions } from "@/components/main/common/options";
import type { Permohonan, Training, KelasItem } from "@/lib/mock/types";
import { PENYELENGGARA, SERTIFIKASI, SetField } from "./permohonanDefaults";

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
  const kelas = kelasList
    .filter((k) => training.find((t) => t.id === k.trainingId)?.nama === f.training)
    .map((k) => k.nama);
  return (
    <>
      <div>
        <Label className={labelClass}>Pelatihan *</Label>
        <SearchSelect
          options={toOptions(training.map((t) => t.nama))}
          value={f.training}
          placeholder="Cari pelatihan"
          onChange={ubahTraining}
        />
      </div>
      <div>
        <Label className={labelClass}>Kelas *</Label>
        <Select
          key={f.training}
          options={toOptions(kelas)}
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
      <div>
        <Label className={labelClass}>Jenis kegiatan</Label>
        <Select
          options={toOptions(["Publik", "Inhouse"])}
          defaultValue={f.jenis}
          onChange={(v) => set("jenis", v)}
        />
      </div>
      <div>
        <Label className={labelClass}>Tipe</Label>
        <Select
          options={toOptions(["Offline", "Blended"])}
          defaultValue={f.tipe}
          onChange={(v) => set("tipe", v)}
        />
      </div>
      <div>
        <Label className={labelClass}>Sertifikasi</Label>
        <Select
          options={SERTIFIKASI}
          defaultValue={f.sertifikasi}
          onChange={(v) => set("sertifikasi", v)}
        />
      </div>
      <div>
        <Label className={labelClass}>Penyelenggara</Label>
        <Select
          options={PENYELENGGARA}
          defaultValue={f.penyelenggara}
          onChange={(v) => set("penyelenggara", v)}
        />
      </div>
      <div className="col-span-2">
        <Label className={labelClass}>Lokasi</Label>
        <Input value={f.lokasi} onChange={(e) => set("lokasi", e.target.value)} />
      </div>
    </>
  );
};

export default BuatPermohonanFields;
