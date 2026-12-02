"use client";

import { useState } from "react";
import Button from "@/components/ui/button/Button";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { simpanProfil } from "@/lib/data/action/akunAction";
import type { BiodataAkun } from "@/lib/data/biodataAkun";

const kelas = [
  "mt-1 h-9 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm",
  "text-gray-900 dark:border-gray-700 dark:text-gray-100",
].join(" ");

const bidang = [
  {
    name: "namaDepan",
    label: "Nama depan",
    autoComplete: "given-name",
    maxLength: 60,
    required: true,
  },
  { name: "namaBelakang", label: "Nama belakang", autoComplete: "family-name", maxLength: 60 },
  { name: "noHp", label: "No. HP", type: "tel", autoComplete: "tel", maxLength: 16 },
  { name: "tempatLahir", label: "Tempat lahir", maxLength: 80 },
  { name: "tanggalLahir", label: "Tanggal lahir", type: "date", autoComplete: "bday" },
  { name: "jabatan", label: "Jabatan", autoComplete: "organization-title", maxLength: 80 },
] as const;

export default function ProfilForm({ biodata }: { biodata: BiodataAkun }) {
  const [sibuk, setSibuk] = useState(false);
  const h = useHasilPeserta("PROFIL_GAGAL_DISIMPAN");

  return (
    <form
      className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
      onSubmit={async (e) => {
        e.preventDefault();
        if (sibuk) return;
        const data = new FormData(e.currentTarget);
        setSibuk(true);
        const hasil = await h.jalankan(() => simpanProfil(data));
        setSibuk(false);
        if (hasil.sukses) h.notify("success", "Profil diperbarui", "Biodata Anda sudah tersimpan.");
      }}
    >
      <div>
        <h2 className="font-semibold">Biodata</h2>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Semua kolom selain nama depan opsional.
        </p>
      </div>
      <fieldset disabled={sibuk} className="grid gap-3 sm:grid-cols-2">
        {bidang.map(({ name, label, ...props }) => (
          <label key={name} className="block text-sm font-medium">
            {label}
            <input name={name} {...props} defaultValue={biodata[name]} className={kelas} />
          </label>
        ))}
        <label className="block text-sm font-medium">
          Jenis kelamin
          <select name="jenisKelamin" defaultValue={biodata.jenisKelamin} className={kelas}>
            <option value="">Pilih jika perlu</option>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
        </label>
      </fieldset>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={sibuk}>
          {sibuk ? "Menyimpan…" : "Simpan profil"}
        </Button>
      </div>
      {h.sesiHabis && <SesiHabisDialog />}
    </form>
  );
}
