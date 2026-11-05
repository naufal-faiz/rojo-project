"use client";
import { useState } from "react";
import { cekFile } from "@/lib/files/cekFile";
import { useToast } from "@/lib/context/ToastContext";
import type { Pendaftaran, Dok } from "@/lib/mock/types";
import { statusJadwal } from "@/lib/mock/sesi";
import { useStore } from "@/lib/mock/useStore";
/** State halaman riwayat kegiatan: pencarian, detail terbuka, dan ganti sertifikat. */
export function useRiwayat() {
  const { permohonan, rows, update } = useStore();
  const { notify } = useToast();
  const [q, setQ] = useState("");
  const [aktif, setAktif] = useState<string | null>(null);
  const [ganti, setGanti] = useState<{ id: string; dok: Dok } | null>(null);
  const riwayat = permohonan.filter(
    (p) =>
      ["Selesai", "Dibatalkan"].includes(statusJadwal(p).t) &&
      `${p.training} ${p.kelas} ${p.no}`.toLowerCase().includes(q.toLowerCase()),
  );
  const dari = (id: string) => rows.filter((r) => r.permohonanId === id);
  const p = permohonan.find((x) => x.id === aktif);
  const unggah = (r: Pendaftaran, f?: File) => {
    if (!f) return;
    const err = cekFile(f);
    if (err) return notify("error", "File ditolak", err);
    const dok = { nama: f.name, url: URL.createObjectURL(f), mime: f.type };
    if (r.sertifikat) setGanti({ id: r.id, dok });
    else {
      update(r.id, { sertifikat: dok });
      notify("success", "Berhasil", "Scan sertifikat tersimpan.");
    }
  };
  const konfirmasiGanti = () => {
    update(ganti!.id, { sertifikat: ganti!.dok });
    setGanti(null);
    notify("success", "Berhasil", "Sertifikat diganti.");
  };
  return {
    riwayat,
    dari,
    p,
    setAktif,
    ganti,
    setGanti,
    unggah,
    update,
    onSearch: setQ,
    konfirmasiGanti,
    jumlahPeserta: (id: string) => dari(id).length,
    jumlahLulus: (id: string) => dari(id).filter((r) => r.hasil === "LULUS").length,
    jumlahScan: (id: string) => dari(id).filter((r) => r.hasil === "LULUS" && r.sertifikat).length,
  };
}
