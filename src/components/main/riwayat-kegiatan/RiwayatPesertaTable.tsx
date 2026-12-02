"use client";

import type { PesertaRiwayat } from "@/lib/data/bacaRiwayat";
import type { EditHasil, KolomHasil } from "@/lib/data/hasilKegiatanTypes";
import { HASIL } from "@/lib/mock/constants";
import ScanSertifikat from "./ScanSertifikat";

const input = [
  "h-9 w-full rounded-md border border-gray-300 bg-transparent px-2 text-sm",
  "text-gray-900 dark:border-gray-700 dark:text-gray-100",
].join(" ");

export default function RiwayatPesertaTable({
  peserta,
  skp,
  edits,
  ubah,
  sibuk,
}: {
  peserta: PesertaRiwayat[];
  skp: boolean;
  edits: Record<string, EditHasil>;
  ubah: (peserta: PesertaRiwayat, kolom: KolomHasil, nilai: string) => void;
  sibuk: boolean;
}) {
  if (!peserta.length) return <p className="text-sm text-gray-500">Tidak ada peserta.</p>;
  return (
    <ul className="max-h-[55vh] divide-y divide-gray-200 overflow-y-auto dark:divide-gray-800">
      {peserta.map((r) => (
        <li key={r.id} className="space-y-2 py-3">
          <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{r.nama}</p>
          <fieldset className="grid grid-cols-2 items-end gap-2 sm:grid-cols-3" disabled={sibuk}>
            <label className="text-xs text-gray-500">
              Hasil
              <select
                value={edits[r.id]?.hasil?.nilai ?? r.hasil ?? ""}
                onChange={(e) => ubah(r, "hasil", e.target.value)}
                className={input}
              >
                <option value="">Belum ada hasil</option>
                {HASIL.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            {(
              [
                { nama: "noRegistrasi", label: "No. registrasi", nilai: r.noRegistrasi },
                { nama: "noSertifikat", label: "No. sertifikat", nilai: r.noSertifikat },
                { nama: "masaBerlaku", label: "Masa berlaku", nilai: r.masaBerlaku, tipe: "date" },
                {
                  nama: "tanggalTerimaSertifikat",
                  label: "Tanggal terima",
                  nilai: r.tanggalTerimaSertifikat,
                  tipe: "date",
                },
                ...(skp ? [{ nama: "noSkp" as const, label: "No. SKP", nilai: r.noSkp }] : []),
              ] satisfies {
                nama: KolomHasil;
                label: string;
                nilai?: string | null;
                tipe?: string;
              }[]
            ).map(({ nama, label, nilai, tipe }) => (
              <label key={nama} className="text-xs text-gray-500">
                {label}
                <input
                  type={tipe ?? "text"}
                  value={edits[r.id]?.[nama]?.nilai ?? nilai ?? ""}
                  onChange={(e) => ubah(r, nama, e.target.value)}
                  className={input}
                />
              </label>
            ))}
          </fieldset>
          <ScanSertifikat peserta={r} />
        </li>
      ))}
    </ul>
  );
}
