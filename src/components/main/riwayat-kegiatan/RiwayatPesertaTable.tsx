"use client";

import Button from "@/components/ui/button/Button";
import type { PesertaRiwayat } from "@/lib/data/bacaRiwayat";
import { HASIL } from "@/lib/mock/constants";
import ScanSertifikat from "./ScanSertifikat";

const input = [
  "h-9 w-full rounded-md border border-gray-300 bg-transparent px-2 text-sm",
  "text-gray-900 dark:border-gray-700 dark:text-gray-100",
].join(" ");

export default function RiwayatPesertaTable({
  peserta,
  skp,
  simpan,
  sibuk,
}: {
  peserta: PesertaRiwayat[];
  skp: boolean;
  simpan: (id: string, form: FormData) => void;
  sibuk: string | null;
}) {
  if (!peserta.length) return <p className="text-sm text-gray-500">Tidak ada peserta.</p>;
  return (
    <ul className="max-h-[55vh] divide-y divide-gray-200 overflow-y-auto dark:divide-gray-800">
      {peserta.map((r) => (
        <li key={r.id} className="space-y-2 py-3">
          <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{r.nama}</p>
          <form
            className="grid grid-cols-2 items-end gap-2 sm:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              simpan(r.id, new FormData(e.currentTarget));
            }}
          >
            <label className="text-xs text-gray-500">
              Hasil
              <select name="hasil" defaultValue={r.hasil ?? ""} className={input}>
                <option value="">Belum ada hasil</option>
                {HASIL.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            {[
              { nama: "noRegistrasi", label: "No. registrasi", nilai: r.noRegistrasi },
              { nama: "noSertifikat", label: "No. sertifikat", nilai: r.noSertifikat },
              { nama: "masaBerlaku", label: "Masa berlaku", nilai: r.masaBerlaku, tipe: "date" },
              {
                nama: "tanggalTerimaSertifikat",
                label: "Tanggal terima",
                nilai: r.tanggalTerimaSertifikat,
                tipe: "date",
              },
              ...(skp ? [{ nama: "noSkp", label: "No. SKP", nilai: r.noSkp }] : []),
            ].map(({ nama, label, nilai, tipe }) => (
              <label key={nama} className="text-xs text-gray-500">
                {label}
                <input
                  name={nama}
                  type={tipe ?? "text"}
                  defaultValue={nilai ?? ""}
                  className={input}
                />
              </label>
            ))}
            <Button size="sm" type="submit" disabled={Boolean(sibuk)}>
              {sibuk === r.id ? "Menyimpan…" : "Simpan hasil"}
            </Button>
          </form>
          <ScanSertifikat peserta={r} />
        </li>
      ))}
    </ul>
  );
}
