"use client";

import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import DatePickerInput from "@/components/main/common/DatePickerInput";
import JenisKelaminField from "@/components/main/common/JenisKelaminField";
import { labelClass } from "@/components/main/common/formStyles";
import type { Pendaftaran } from "@/lib/mock/types";

export default function PendaftaranDataDiriFields({
  f,
  set,
  kunciNik,
  cariNik,
  ulang,
}: {
  f: Pendaftaran;
  set: <K extends keyof Pendaftaran>(k: K, v: Pendaftaran[K]) => void;
  kunciNik: boolean;
  cariNik: () => void;
  ulang: boolean;
}) {
  return (
    <>
      <div>
        <Label htmlFor="daftar-nik" className={labelClass}>
          NIK *
        </Label>
        <Input
          id="daftar-nik"
          value={f.nik}
          onChange={(e) => set("nik", e.target.value.replace(/\D/g, "").slice(0, 16))}
          onBlur={cariNik}
          disabled={kunciNik}
        />
      </div>
      <div>
        <Label htmlFor="daftar-nama" className={labelClass}>
          Nama peserta *
        </Label>
        <Input id="daftar-nama" value={f.nama} onChange={(e) => set("nama", e.target.value)} />
      </div>
      {ulang && (
        <p className="col-span-2 text-xs text-warning-600">
          Data dari master diisi otomatis. Periksa ulang dokumen yang akan dipakai, lalu unggah
          pakta baru.
        </p>
      )}
      <div>
        <Label htmlFor="daftar-tempat" className={labelClass}>
          Tempat lahir *
        </Label>
        <Input
          id="daftar-tempat"
          value={f.tempatLahir}
          onChange={(e) => set("tempatLahir", e.target.value)}
        />
      </div>
      <div>
        <Label className={labelClass}>Tanggal lahir *</Label>
        <DatePickerInput value={f.tglLahir} onChange={(value) => set("tglLahir", value)} />
      </div>
      <JenisKelaminField value={f.jenisKelamin} onChange={(value) => set("jenisKelamin", value)} />
      <div>
        <Label htmlFor="daftar-hp" className={labelClass}>
          No. HP
        </Label>
        <Input id="daftar-hp" value={f.hp} onChange={(e) => set("hp", e.target.value)} />
      </div>
      <div>
        <Label htmlFor="daftar-jabatan" className={labelClass}>
          Jabatan
        </Label>
        <Input
          id="daftar-jabatan"
          value={f.jabatan ?? ""}
          onChange={(e) => set("jabatan", e.target.value)}
        />
      </div>
    </>
  );
}
