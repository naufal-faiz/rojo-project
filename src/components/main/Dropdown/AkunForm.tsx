"use client";

import { useState } from "react";
import Button from "@/components/ui/button/Button";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { ubahKataSandi } from "@/lib/data/action/akunAction";

const input = [
  "mt-1 h-9 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm",
  "text-gray-900 dark:border-gray-700 dark:text-gray-100",
].join(" ");

export default function AkunForm() {
  const [sibuk, setSibuk] = useState(false);
  const h = useHasilPeserta("KATA_SANDI_GAGAL_DISIMPAN");

  return (
    <form
      className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
      onSubmit={async (e) => {
        e.preventDefault();
        if (sibuk) return;
        const form = e.currentTarget;
        const data = new FormData(form);
        setSibuk(true);
        const hasil = await h.jalankan(() => ubahKataSandi(data));
        setSibuk(false);
        if (hasil.sukses) {
          form.reset();
          h.notify("success", "Kata sandi diperbarui", "");
        }
      }}
    >
      <fieldset disabled={sibuk} className="space-y-3">
        <legend className="font-semibold">Ubah kata sandi</legend>
        {[
          ["lama", "Kata sandi saat ini", "current-password"],
          ["baru", "Kata sandi baru", "new-password"],
          ["ulang", "Ulangi kata sandi baru", "new-password"],
        ].map(([name, label, autoComplete]) => (
          <label key={name} className="block text-sm font-medium">
            {label}
            <input
              name={name}
              type="password"
              autoComplete={autoComplete}
              minLength={name === "lama" ? undefined : 8}
              required
              className={input}
            />
          </label>
        ))}
        <p className="text-xs text-gray-600 dark:text-gray-400">Gunakan minimal 8 karakter.</p>
      </fieldset>
      <Button type="submit" size="sm" disabled={sibuk}>
        {sibuk ? "Menyimpan…" : "Simpan kata sandi"}
      </Button>
      {h.sesiHabis && <SesiHabisDialog />}
    </form>
  );
}
