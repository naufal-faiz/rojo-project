"use client";
import React from "react";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import SearchSelect from "@/components/form/SearchSelect";
import { labelClass } from "@/components/main/common/formStyles";
import type { Pendaftaran } from "@/lib/mock/types";
import { label } from "@/lib/mock/pendaftaranHelpers";
interface PendaftaranPerusahaanFieldsProps {
  /** Nilai form saat ini */
  f: Pendaftaran;
  /** Setter satu field form */
  set: <K extends keyof Pendaftaran>(k: K, v: Pendaftaran[K]) => void;
  /** Peserta bekerja di depot / cabang */
  isDepot: boolean;
  /** Mengubah pilihan depot / cabang */
  toggleDepot: (checked: boolean) => void;
  /** Mengisi nama depot sekaligus menyesuaikan alamat */
  ubahDepot: (v: string) => void;
  /** Daftar perusahaan yang sudah pernah dipakai */
  perusahaan: Pendaftaran[];
  /** Memilih perusahaan dari daftar atau mengetik baru */
  pilihPerusahaan: (value: string) => void;
}

/** Blok kiri form: perusahaan peserta dan lokasi tempat bekerja. */
const PendaftaranPerusahaanFields: React.FC<PendaftaranPerusahaanFieldsProps> = ({
  f,
  set,
  isDepot,
  toggleDepot,
  ubahDepot,
  perusahaan,
  pilihPerusahaan,
}) => (
  <>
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
    <div>
      <Label className={labelClass}>Alamat peserta</Label>
      <Input
        value={f.alamat}
        onChange={(e) => set("alamat", e.target.value)}
        placeholder="Alamat tempat tinggal peserta"
      />
    </div>
    <div className="col-span-2 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-gray-100 pt-2.5 dark:border-white/5">
      <p className="col-span-2 text-xs font-medium text-gray-500 dark:text-gray-400">
        Lokasi perusahaan tempat peserta bekerja
      </p>
      <label className="col-span-2 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
        <input
          type="checkbox"
          className="h-4 w-4 accent-brand-500"
          checked={isDepot}
          onChange={(e) => toggleDepot(e.target.checked)}
        />
        Dari depot / cabang
      </label>
      {isDepot && (
        <div>
          <Label className={labelClass}>Nama depot / cabang</Label>
          <Input
            value={f.depot}
            onChange={(e) => ubahDepot(e.target.value)}
            placeholder="Contoh: Banjar"
          />
        </div>
      )}
      <div className={isDepot ? "" : "col-span-2"}>
        <Label className={labelClass}>
          {isDepot ? "Alamat depot / cabang (opsional)" : "Alamat perusahaan (opsional)"}
        </Label>
        <Input
          value={f.alamatUsaha ?? ""}
          onChange={(e) => set("alamatUsaha", e.target.value)}
          placeholder="Boleh dikosongkan"
        />
      </div>
    </div>
  </>
);

export default PendaftaranPerusahaanFields;
