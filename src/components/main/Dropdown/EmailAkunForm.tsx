"use client";

import { useState } from "react";
import Button from "@/components/ui/button/Button";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { ubahEmail } from "@/lib/data/action/akunAction";

export default function EmailAkunForm({ aktif }: { aktif: boolean }) {
  const [sibuk, setSibuk] = useState(false);
  const h = useHasilPeserta("EMAIL_AKUN_GAGAL");

  if (!aktif) {
    return (
      <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
        Perubahan email tersedia setelah email perusahaan dikonfigurasi.
      </p>
    );
  }

  return (
    <form
      className="mt-4 space-y-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (sibuk) return;
        const form = e.currentTarget;
        const data = new FormData(form);
        setSibuk(true);
        const hasil = await h.jalankan(() => ubahEmail(data));
        setSibuk(false);
        if (hasil.sukses) {
          form.reset();
          h.notify("success", "Permintaan dikirim", "Periksa email untuk menyelesaikan perubahan.");
        }
      }}
    >
      <label className="block text-sm font-medium">
        Alamat email baru
        <input
          name="email"
          type="email"
          maxLength={254}
          autoComplete="email"
          required
          disabled={sibuk}
          className="mt-1 block h-9 w-full rounded-lg border px-3 dark:border-gray-700"
        />
      </label>
      <Button type="submit" size="sm" disabled={sibuk}>
        {sibuk ? "Mengirim…" : "Kirim konfirmasi"}
      </Button>
      {h.sesiHabis && <SesiHabisDialog />}
    </form>
  );
}
