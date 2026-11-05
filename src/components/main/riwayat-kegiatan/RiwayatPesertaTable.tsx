"use client";
import React from "react";
import Badge from "@/components/ui/badge/Badge";
import Input from "@/components/form/input/InputField";
import DatePickerInput from "@/components/main/common/DatePickerInput";
import { actionButtonClass } from "@/components/main/common/ActionButton";
import DokumenChips from "@/components/main/pendaftaran/DokumenChips";
import { FileEdit, FileUpload } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import { HASIL } from "@/lib/mock/constants";
import { label } from "@/lib/mock/pendaftaranHelpers";
/** Kelas daftar peserta pada modal detail riwayat. */
const KELAS_DAFTAR = [
  "max-h-[380px] divide-y divide-gray-100 overflow-y-auto rounded-xl",
  "border border-gray-200 dark:divide-white/5 dark:border-white/10",
].join(" ");

interface RiwayatPesertaTableProps {
  /** Peserta pada satu permohonan */
  peserta: Pendaftaran[];
  /** Mengubah satu field peserta */
  update: (id: string, patch: Partial<Pendaftaran>) => void;
  /** Mengunggah/ganti scan sertifikat peserta */
  unggah: (r: Pendaftaran, f?: File) => void;
}

/** Daftar peserta pada modal detail: hasil, nomor dan masa berlaku sertifikat, scan. */
const RiwayatPesertaTable: React.FC<RiwayatPesertaTableProps> = ({ peserta, update, unggah }) => (
  <>
    <div className="grid grid-cols-[1.4fr_90px_1fr_140px_150px] gap-2 px-1 pb-1 text-xs font-medium text-gray-500">
      <span>Peserta</span>
      <span>Hasil</span>
      <span>No. sertifikat</span>
      <span>Masa berlaku</span>
      <span>Scan</span>
    </div>
    <ul className={KELAS_DAFTAR}>
      {peserta.length === 0 && (
        <li className="p-4 text-center text-sm text-gray-500">Tidak ada peserta.</li>
      )}
      {peserta.map((r) => (
        <li
          key={r.id}
          className="grid grid-cols-[1.4fr_90px_1fr_140px_150px] items-center gap-2 px-2 py-1.5"
        >
          <div className="min-w-0">
            <p className="truncate text-sm text-gray-800 dark:text-white/90">{r.nama}</p>
            <p className="truncate text-xs text-gray-500">{label(r)}</p>
          </div>
          <Badge size="sm" color={r.hasil === "LULUS" ? "success" : "warning"}>
            {HASIL.find((h) => h.value === r.hasil)?.label ?? "-"}
          </Badge>
          {r.hasil === "LULUS" ? (
            <>
              <Input
                value={r.noSertifikat ?? ""}
                onChange={(e) => update(r.id, { noSertifikat: e.target.value })}
                placeholder="Nomor"
              />
              <DatePickerInput
                value={r.masaBerlaku ?? ""}
                onChange={(v) => update(r.id, { masaBerlaku: v })}
              />
              <div className="flex items-center gap-2">
                {r.sertifikat && (
                  <DokumenChips
                    dok={{ SURAT_KERJA: r.sertifikat }}
                    tampil={["SURAT_KERJA"]}
                    nama={{ SURAT_KERJA: "Sertifikat" }}
                  />
                )}
                <label
                  className={`${actionButtonClass(r.sertifikat ? "warning" : "success")} cursor-pointer`}
                >
                  <span className="flex size-4 items-center justify-center [&_svg]:size-4">
                    {r.sertifikat ? <FileEdit /> : <FileUpload />}
                  </span>
                  {r.sertifikat ? "Ganti" : "Upload"}
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      unggah(r, e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </>
          ) : (
            <span className="col-span-3 text-xs text-gray-400">-</span>
          )}
        </li>
      ))}
    </ul>
  </>
);

export default RiwayatPesertaTable;
