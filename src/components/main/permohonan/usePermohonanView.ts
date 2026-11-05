"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/lib/context/ToastContext";
import type { Permohonan } from "@/lib/mock/types";
import { formatSesi } from "@/lib/mock/sesi";
import { useStore } from "@/lib/mock/useStore";
/** State halaman permohonan: pencarian, modal buat/kelola, dan pembatalan. */
export function usePermohonanView() {
  const { permohonan, rows, batalkan } = useStore();
  const { notify } = useToast();
  const [q, setQ] = useState("");
  const [buat, setBuat] = useState(false);
  const sp = useSearchParams();
  const [kelola, setKelola] = useState<string | null>(sp.get("kelola"));
  const [batal, setBatal] = useState<Permohonan | null>(null);
  const data = permohonan.filter((p) =>
    `${p.training} ${p.kelas} ${p.no} ${p.lokasi}`.toLowerCase().includes(q.toLowerCase()),
  );
  const aktif = permohonan.find((p) => p.id === kelola);
  const jumlahPeserta = (id: string) => rows.filter((r) => r.permohonanId === id).length;
  const unduh = (p: Permohonan) =>
    notify(
      "info",
      "Unduh ZIP",
      `${p.training}, ${formatSesi(p.sesi)}.zip aktif setelah terhubung ke Supabase Storage.`,
    );
  const konfirmasiBatal = () => {
    batalkan(batal!.id);
    setBatal(null);
    notify("success", "Berhasil", "Permohonan dibatalkan.");
  };
  return {
    data,
    onSearch: setQ,
    buat,
    setBuat,
    aktif,
    setKelola,
    batal,
    setBatal,
    jumlahPeserta,
    unduh,
    konfirmasiBatal,
  };
}
