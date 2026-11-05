"use client";
import React from "react";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import DatePickerInput from "@/components/main/common/DatePickerInput";
import { labelClass } from "@/components/main/common/formStyles";
import type { Pendaftaran } from "@/lib/mock/types";
import { label } from "@/lib/mock/pendaftaranHelpers";
/** Kelas daftar saran dari master. */
const KELAS_SARAN = [
  "absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white",
  "shadow-lg dark:border-gray-700 dark:bg-gray-900",
].join(" ");

/** Kelas satu baris saran peserta. */
const KELAS_BARIS_SARAN = [
  "flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left",
  "hover:bg-gray-50 dark:hover:bg-white/5",
].join(" ");

interface PendaftaranDataDiriFieldsProps {
  /** Nilai form saat ini */
  f: Pendaftaran;
  /** Setter satu field form */
  set: <K extends keyof Pendaftaran>(k: K, v: Pendaftaran[K]) => void;
  /** Saran peserta dari master (maks 5) */
  saran: Pendaftaran[];
  /** Mengambil data dan dokumen dari master */
  pilih: (m: Pendaftaran) => void;
  /** Sudah memilih data dari master */
  ulang: boolean;
  /** Pendaftaran yang diedit; null berarti peserta baru */
  initial: Pendaftaran | null;
  /** NIK sudah ada di master */
  nikDup: boolean;
}

/** Blok kiri form: pencarian master, identitas, dan tanggal lahir peserta. */
const PendaftaranDataDiriFields: React.FC<PendaftaranDataDiriFieldsProps> = ({
  f,
  set,
  saran,
  pilih,
  ulang,
  initial,
  nikDup,
}) => (
  <>
    <div className="relative col-span-2">
      <Label className={labelClass}>Nama peserta *</Label>
      <Input
        value={f.nama}
        onChange={(e) => set("nama", e.target.value)}
        placeholder="Ketik nama atau NIK untuk mencari di master"
      />
      {saran.length > 0 && (
        <ul className={KELAS_SARAN}>
          {saran.map((m) => (
            <li key={m.nik}>
              <button type="button" onClick={() => pilih(m)} className={KELAS_BARIS_SARAN}>
                <span>
                  <span className="block text-sm text-gray-800 dark:text-white/90">{m.nama}</span>
                  <span className="block text-xs text-gray-500">{m.nik}</span>
                </span>
                <span className="text-xs text-gray-500">{label(m)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {ulang && !initial && (
        <p className="mt-1 text-xs text-warning-600">
          Data dan dokumen diambil dari master. Crosscheck ulang kelayakannya; pakta integritas
          wajib diupload baru.
        </p>
      )}
    </div>
    <div>
      <Label className={labelClass}>NIK *</Label>
      <Input
        value={f.nik}
        onChange={(e) => set("nik", e.target.value.replace(/\D/g, "").slice(0, 16))}
        error={nikDup}
        hint={nikDup ? "NIK sudah ada di master, pilih dari saran nama." : undefined}
      />
    </div>
    <div>
      <Label className={labelClass}>No. HP</Label>
      <Input value={f.hp} onChange={(e) => set("hp", e.target.value)} />
    </div>
    <div>
      <Label className={labelClass}>Tempat lahir *</Label>
      <Input value={f.tempatLahir} onChange={(e) => set("tempatLahir", e.target.value)} />
    </div>
    <div>
      <Label className={labelClass}>Tanggal lahir *</Label>
      <DatePickerInput value={f.tglLahir} onChange={(v) => set("tglLahir", v)} />
    </div>
  </>
);

export default PendaftaranDataDiriFields;
