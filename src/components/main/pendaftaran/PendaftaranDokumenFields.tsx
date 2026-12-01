"use client";

import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { JENIS } from "@/lib/mock/constants";
import type { Jenis, Dok } from "@/lib/mock/types";
import DokumenChips from "./DokumenChips";
import PenggantiDokumen from "./PenggantiDokumen";

const pilihClass = [
  "cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-gray-700",
  "ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:text-gray-300 dark:ring-gray-700",
].join(" ");

export default function PendaftaranDokumenFields({
  dok,
  pending,
  pilihFile,
  konfirmasi,
  sibuk,
  unggah,
  batalkanUnggah,
  tersimpan,
}: {
  dok: Partial<Record<Jenis, Dok>>;
  pending: Partial<Record<Jenis, Dok>>;
  pilihFile: (jenis: Jenis, file?: File) => void;
  konfirmasi: (jenis: Jenis, terima: boolean) => void;
  sibuk: boolean;
  unggah: Jenis[];
  batalkanUnggah: (jenis: Jenis) => void;
  tersimpan: boolean;
}) {
  return (
    <div className="rounded-xl border border-gray-200 p-3 dark:border-white/10">
      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
        Dokumen (PNG, JPG, JPEG, PDF · maks. 3 MB)
      </p>
      {!tersimpan && (
        <p className="mt-1 text-xs text-gray-500">Simpan data untuk mulai mengunggah.</p>
      )}
      <ul className="mt-2 divide-y divide-gray-100 dark:divide-white/5">
        {JENIS.map(({ key, label }) => {
          const lama = dok[key];
          const baru = pending[key];
          const mengunggah = unggah.includes(key);
          return (
            <li key={key} className="py-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-gray-800 dark:text-gray-200">
                  {label}
                  {key === "PAKTA" && (
                    <span className="pl-1 text-xs text-gray-500">· Selalu baru</span>
                  )}
                </p>
                {mengunggah && (
                  <Button size="sm" variant="outline" onClick={() => batalkanUnggah(key)}>
                    Batal unggah
                  </Button>
                )}
                {tersimpan && !baru && !mengunggah && (
                  <Label className={pilihClass + (sibuk ? " opacity-50" : "")}>
                    {lama ? "Ganti" : "Pilih"}
                    <input
                      type="file"
                      aria-label={`Unggah ${label}`}
                      accept=".png,.jpg,.jpeg,.pdf"
                      disabled={sibuk}
                      className="sr-only"
                      onChange={(e) => {
                        pilihFile(key, e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </Label>
                )}
              </div>
              {baru && tersimpan ? (
                <PenggantiDokumen
                  jenis={key}
                  lama={lama}
                  baru={baru}
                  sibuk={sibuk}
                  konfirmasi={(terima) => konfirmasi(key, terima)}
                />
              ) : lama ? (
                <DokumenChips dok={{ [key]: lama }} tampil={[key]} nama={{ [key]: lama.nama }} />
              ) : (
                <p className="text-xs text-gray-500">Belum ada</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
