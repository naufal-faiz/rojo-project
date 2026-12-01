"use client";
import React from "react";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import SearchSelect from "@/components/form/SearchSelect";
import DatePickerInput from "@/components/main/common/DatePickerInput";
import JenisKelaminField from "@/components/main/common/JenisKelaminField";
import { labelClass } from "@/components/main/common/formStyles";
import type { Pendaftaran } from "@/lib/mock/types";
import { label } from "@/lib/mock/pendaftaranHelpers";
import PesertaLokasiFields from "./PesertaLokasiFields";

interface PesertaDetailFieldsProps {
  /** Nilai form saat ini */
  f: Pendaftaran;
  /** Setter satu field form */
  setF: React.Dispatch<React.SetStateAction<Pendaftaran>>;
  /** Peserta baru (NIK boleh diisi) atau edit data yang ada */
  baruMode: boolean;
  /** Daftar perusahaan yang sudah pernah dipakai */
  perusahaan: Pendaftaran[];
  /** Memilih perusahaan dari daftar atau mengetik baru */
  pilihPerusahaan: (value: string) => void;
}

/** Kolom kiri modal detail: identitas peserta dan lokasi tempat bekerja. */
const PesertaDetailFields: React.FC<PesertaDetailFieldsProps> = ({
  f,
  setF,
  baruMode,
  perusahaan,
  pilihPerusahaan,
}) => {
  const T = (k: keyof Pendaftaran, l: string, type?: string, span = "") => (
    <div className={span}>
      <Label className={labelClass}>{l}</Label>
      {type === "date" ? (
        <DatePickerInput
          value={String(f[k] ?? "")}
          onChange={(v) => setF((s) => ({ ...s, [k]: v }))}
        />
      ) : (
        <Input
          type={type}
          value={String(f[k] ?? "")}
          onChange={(e) => setF((s) => ({ ...s, [k]: e.target.value }))}
        />
      )}
    </div>
  );
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
      {T("nama", "Nama *", undefined, "col-span-2")}
      <div>
        <Label className={labelClass}>NIK *</Label>
        <Input
          value={f.nik}
          disabled={!baruMode}
          onChange={(e) =>
            setF((s) => ({ ...s, nik: e.target.value.replace(/\D/g, "").slice(0, 16) }))
          }
        />
      </div>
      {T("hp", "No. HP")}
      {T("tempatLahir", "Tempat lahir *")}
      {T("tglLahir", "Tanggal lahir *", "date")}
      <JenisKelaminField
        value={f.jenisKelamin}
        onChange={(jenisKelamin) => setF((s) => ({ ...s, jenisKelamin }))}
      />
      {T("jabatan", "Jabatan")}
      <div>
        <Label className={labelClass}>Nama perusahaan</Label>
        <SearchSelect
          options={perusahaan.map((r) => ({
            value: label(r),
            label: label(r),
            description: r.alamatUsaha || "Alamat belum tercatat",
          }))}
          value={f.perusahaan ? label(f) : ""}
          onChange={pilihPerusahaan}
          placeholder="Cari perusahaan / cabang"
          allowCustom
        />
      </div>
      {T("alamat", "Alamat peserta")}
      <PesertaLokasiFields f={f} setF={setF} perusahaan={perusahaan} />
    </div>
  );
};

export default PesertaDetailFields;
