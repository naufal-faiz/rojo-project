"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { useDaftarServer } from "@/components/main/common/useDaftarServer";
import { pesertaPermohonanAction } from "@/lib/data/action/permohonanAction";
import type { DaftarPermohonan } from "@/lib/data/bacaPermohonan";
import type { Permohonan } from "@/lib/mock/types";

export function usePermohonanView(daftar: DaftarPermohonan) {
  const router = useRouter();
  const paging = useDaftarServer("/permohonan", daftar.query);
  const h = useHasilPeserta("PERMOHONAN_GAGAL_DISIMPAN");
  const [sibuk, mulai] = useTransition();
  const [buat, setBuat] = useState(false);
  const [edit, setEdit] = useState(false);
  const [batal, setBatal] = useState<Permohonan | null>(null);

  const setKelola = (id: string | null) => {
    const params = new URLSearchParams();
    if (daftar.query) params.set("q", daftar.query);
    if (daftar.page > 1) params.set("page", String(daftar.page));
    if (id) params.set("kelola", id);
    mulai(() => router.replace(`/permohonan?${params}`, { scroll: false }));
  };
  const konfirmasiBatal = () =>
    mulai(async () => {
      if (!batal) return;
      const hasil = await h.jalankan(() => pesertaPermohonanAction(batal.id, "batal"));
      setBatal(null);
      if (hasil.sukses) h.notify("success", "Permohonan dibatalkan", "Peserta kembali ke antrean.");
    });
  return {
    ...paging,
    buat,
    setBuat,
    edit,
    setEdit,
    setKelola,
    batal,
    setBatal,
    konfirmasiBatal,
    sibuk,
    sesiHabis: h.sesiHabis,
  };
}
