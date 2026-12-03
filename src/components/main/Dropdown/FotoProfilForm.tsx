"use client";

import { useRef, useState } from "react";
import Button from "@/components/ui/button/Button";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { simpanFotoProfil } from "@/lib/data/action/fotoProfilAction";
import type { IdentitasAkun } from "@/lib/data/identitasAkun";
import AvatarAkun from "./AvatarAkun";

const panel = [
  "flex flex-col items-center justify-center gap-4 rounded-xl border border-gray-200",
  "bg-white p-5 text-center dark:border-gray-800 dark:bg-gray-900",
].join(" ");

export default function FotoProfilForm({
  akun,
}: {
  akun: Pick<IdentitasAkun, "foto" | "inisial" | "nama">;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [sibuk, setSibuk] = useState(false);
  const h = useHasilPeserta("FOTO_PROFIL_GAGAL");

  return (
    <section className={panel} aria-label="Foto profil">
      <AvatarAkun akun={akun} ukuran={144} />
      <h2 className="max-w-full wrap-break-word font-semibold">{akun.nama}</h2>
      <div className="space-y-2">
        <p className="text-xs text-gray-600 dark:text-gray-400">JPG atau PNG · maks. 768 KB</p>
        <Button size="sm" variant="outline" disabled={sibuk} onClick={() => input.current?.click()}>
          {sibuk ? "Menyimpan…" : akun.foto ? "Ganti foto" : "Pilih foto"}
        </Button>
      </div>
      <input
        ref={input}
        hidden
        type="file"
        accept="image/jpeg,image/png"
        disabled={sibuk}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          if (
            !file.size ||
            file.size > 768 * 1024 ||
            !["image/jpeg", "image/png"].includes(file.type)
          ) {
            return h.laporkan("FOTO_PROFIL_TIDAK_VALID");
          }
          const data = new FormData();
          data.set("foto", file);
          setSibuk(true);
          const hasil = await h.jalankan(() => simpanFotoProfil(data));
          setSibuk(false);
          if (hasil.sukses) h.notify("success", "Foto profil diperbarui", "");
        }}
      />
      {h.sesiHabis && <SesiHabisDialog />}
    </section>
  );
}
