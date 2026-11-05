"use client";
import { useState } from "react";
import { useToast } from "@/lib/context/ToastContext";
import type { Permohonan, Pendaftaran, Dok, Hasil } from "@/lib/mock/types";
import { useStore } from "@/lib/mock/useStore";
import { cekFile } from "@/lib/files/cekFile";

/** State modal kelola permohonan: daftar peserta, antrean, dan aksi peserta. */
export function useKelolaPermohonan(p: Permohonan) {
  const { rows, update, pilihPeserta, keluarkan } = useStore();
  const { notify } = useToast();
  const [pilih, setPilih] = useState<string[]>([]);
  const [out, setOut] = useState<Pendaftaran | null>(null);
  const [ganti, setGanti] = useState<{ id: string; dok: Dok } | null>(null);
  const peserta = rows.filter((r) => r.permohonanId === p.id);
  const antrean = rows.filter((r) => r.status === "SIAP");
  const unggah = (r: Pendaftaran, f?: File) => {
    if (!f) return;
    const err = cekFile(f);
    if (err) return notify("error", "File ditolak", err);
    const dok = { nama: f.name, url: URL.createObjectURL(f), mime: f.type };
    if (r.sertifikat) setGanti({ id: r.id, dok });
    else {
      update(r.id, { sertifikat: dok });
      notify("success", "Berhasil", "Sertifikat tersimpan.");
    }
  };
  const toggle = (id: string, checked: boolean) => {
    setPilih((s) => (checked ? [...s, id] : s.filter((x) => x !== id)));
  };
  const ubahHasil = (id: string, v: string) => update(id, { hasil: v as Hasil });
  const tambahkan = () => {
    pilihPeserta(p.id, pilih);
    notify("success", "Berhasil", `${pilih.length} peserta ditambahkan.`);
    setPilih([]);
  };
  const konfirmasiKeluar = () => {
    keluarkan(out!.id);
    setOut(null);
    notify("success", "Berhasil", "Peserta kembali ke antrean.");
  };
  const konfirmasiGanti = () => {
    update(ganti!.id, { sertifikat: ganti!.dok });
    setGanti(null);
    notify("success", "Berhasil", "Sertifikat diganti.");
  };
  return {
    peserta,
    antrean,
    pilih,
    toggle,
    tambahkan,
    out,
    setOut,
    ganti,
    setGanti,
    unggah,
    ubahHasil,
    konfirmasiKeluar,
    konfirmasiGanti,
  };
}
