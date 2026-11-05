"use client";
import React from "react";
import Select from "@/components/form/Select";
import ActionButton, { actionButtonClass } from "@/components/main/common/ActionButton";
import DokumenChips from "@/components/main/pendaftaran/DokumenChips";
import { CloseLineIcon, FileEdit, FileUpload } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import { HASIL } from "@/lib/mock/constants";
import { label } from "@/lib/mock/pendaftaranHelpers";
interface KelolaPesertaTableProps {
  /** Peserta yang sudah terdaftar pada permohonan */
  peserta: Pendaftaran[];
  /** Mengubah hasil peserta */
  ubahHasil: (id: string, v: string) => void;
  /** Mengunggah/ganti scan sertifikat peserta */
  unggah: (r: Pendaftaran, f?: File) => void;
  /** Meminta konfirmasi mengeluarkan peserta */
  keluarkan: (r: Pendaftaran) => void;
}

/** Kelas daftar peserta: kotak bergaris dengan area gulir. */
const KELAS_DAFTAR = [
  "max-h-[360px] divide-y divide-gray-100 overflow-y-auto rounded-xl",
  "border border-gray-200 dark:divide-white/5 dark:border-white/10",
].join(" ");

/** Kolom kiri modal kelola: daftar peserta terdaftar beserta aksinya. */
const KelolaPesertaTable: React.FC<KelolaPesertaTableProps> = ({
  peserta,
  ubahHasil,
  unggah,
  keluarkan,
}) => (
  <div>
    <p className="mb-1 text-xs font-medium text-gray-700 dark:text-gray-300">
      Peserta ({peserta.length})
    </p>
    <ul className={KELAS_DAFTAR}>
      {peserta.length === 0 && (
        <li className="p-4 text-center text-sm text-gray-500">
          Belum ada peserta. Pilih dari antrean.
        </li>
      )}
      {peserta.map((r) => (
        <li key={r.id} className="grid grid-cols-[1fr_150px_auto] items-center gap-2 px-3 py-1.5">
          <div className="min-w-0">
            <p className="truncate text-sm text-gray-800 dark:text-white/90">{r.nama}</p>
            <p className="truncate text-xs text-gray-500">{label(r)}</p>
          </div>
          <Select
            key={r.id + r.hasil}
            options={HASIL}
            placeholder="Hasil"
            defaultValue={r.hasil ?? ""}
            onChange={(v) => ubahHasil(r.id, v)}
          />
          <div className="flex items-center gap-2">
            {r.sertifikat && (
              <DokumenChips
                dok={{ SURAT_KERJA: r.sertifikat }}
                tampil={["SURAT_KERJA"]}
                nama={{ SURAT_KERJA: "Sertifikat" }}
              />
            )}
            {r.hasil === "LULUS" && (
              <label
                className={`${actionButtonClass(r.sertifikat ? "warning" : "success")} cursor-pointer`}
              >
                <span className="flex size-4 items-center justify-center [&_svg]:size-4">
                  {r.sertifikat ? <FileEdit /> : <FileUpload />}
                </span>
                {r.sertifikat ? "Ganti sertifikat" : "Upload sertifikat"}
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
            )}
            <ActionButton tone="error" icon={<CloseLineIcon />} onClick={() => keluarkan(r)}>
              Keluarkan
            </ActionButton>
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export default KelolaPesertaTable;
