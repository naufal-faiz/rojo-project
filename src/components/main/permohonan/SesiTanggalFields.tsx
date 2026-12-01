"use client";
import React from "react";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import Label from "@/components/form/Label";
import DatePickerInput from "@/components/main/common/DatePickerInput";
import { labelClass } from "@/components/main/common/formStyles";
import { formatSesi } from "@/lib/mock/sesi";
import SesiModeFields from "./SesiModeFields";

interface SesiTanggalFieldsProps {
  /** Tanggal sesi yang sudah ditambahkan */
  sesi: string[];
  /** Mode pilih tanggal: "single" atau "range" */
  mode: string;
  /** Mengubah mode pilih tanggal */
  setMode: (v: string) => void;
  /** Lewati Sabtu–Minggu saat menambah sesi */
  skipWeekend: boolean;
  /** Mengubah opsi lewati Sabtu–Minggu */
  setSkipWeekend: (v: boolean) => void;
  /** Tanggal awal yang sedang dipilih */
  tgl: string;
  /** Mengubah tanggal awal */
  setTgl: (v: string) => void;
  /** Tanggal akhir untuk mode rentang */
  akhir: string;
  /** Mengubah tanggal akhir */
  setAkhir: (v: string) => void;
  /** Menambahkan tanggal terpilih ke daftar sesi */
  tambahSesi: () => void;
  /** Menghapus satu tanggal dari daftar sesi */
  hapusSesi: (d: string) => void;
}

/** Blok pemilihan tanggal sesi: mode, kalender, daftar sesi terpilih. */
const SesiTanggalFields: React.FC<SesiTanggalFieldsProps> = (p) => (
  <div className="col-span-full">
    <Label className={labelClass}>
      Tanggal sesi * <span className="text-gray-500">({p.sesi.length} sesi)</span>
    </Label>
    <SesiModeFields
      mode={p.mode}
      setMode={p.setMode}
      skipWeekend={p.skipWeekend}
      setSkipWeekend={p.setSkipWeekend}
    />
    <div className="flex flex-wrap items-center gap-2">
      <div className="w-48">
        <DatePickerInput
          value={p.tgl}
          onChange={p.setTgl}
          placeholder={p.mode === "range" ? "Tanggal awal" : "Pilih tanggal sesi"}
        />
      </div>
      {p.mode === "range" && (
        <>
          <span className="text-xs text-gray-500">sampai</span>
          <div className="w-48">
            <DatePickerInput value={p.akhir} onChange={p.setAkhir} placeholder="Tanggal akhir" />
          </div>
        </>
      )}
      <Button size="sm" onClick={p.tambahSesi}>
        Tambah sesi
      </Button>
    </div>
    {p.skipWeekend && (
      <p className="mt-1 text-xs text-gray-500">Berlaku untuk tanggal yang akan ditambahkan.</p>
    )}
    <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">{formatSesi(p.sesi)}</p>
    <div className="mt-1 flex max-h-24 flex-wrap items-center gap-1 overflow-y-auto">
      {p.sesi.map((d) => (
        <button
          key={d}
          type="button"
          aria-label={`Hapus sesi ${formatSesi([d])}`}
          title={`Hapus ${formatSesi([d])}`}
          onClick={() => p.hapusSesi(d)}
        >
          <Badge size="sm" color="light">
            {formatSesi([d])} ✕
          </Badge>
        </button>
      ))}
    </div>
  </div>
);

export default SesiTanggalFields;
