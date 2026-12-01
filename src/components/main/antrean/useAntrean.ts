"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { useDaftarServer } from "@/components/main/common/useDaftarServer";
import type { Pendaftaran } from "@/lib/mock/types";
import { kembalikanAntreanAction } from "@/lib/data/action/antreanAction";

export type Tab = "SIAP" | "DIKEMBALIKAN";

export function useAntrean(tab: Tab, query: string) {
  const router = useRouter();
  const paging = useDaftarServer("/antrean", query, { tab });
  const h = useHasilPeserta("PERMOHONAN_GAGAL_DISIMPAN");
  const [sibuk, mulai] = useTransition();
  const [buat, setBuat] = useState(false);
  const [edit, setEdit] = useState<Pendaftaran | null>(null);
  const [target, setTarget] = useState<Pendaftaran | null>(null);
  const [catatan, setCatatan] = useState("");
  const tutup = () => {
    setTarget(null);
    setCatatan("");
  };

  const kirim = () =>
    mulai(async () => {
      if (!target) return;
      const hasil = await h.jalankan(() => kembalikanAntreanAction(target.id, catatan));
      if (!hasil.sukses) return;
      h.notify(
        "success",
        "Pendaftaran dikembalikan",
        "Anggi dapat melihat catatan di Pendaftaran.",
      );
      tutup();
    });
  const gantiTab = (tujuan: Tab) => {
    const params = new URLSearchParams({ tab: tujuan });
    if (query) params.set("q", query);
    mulai(() => router.replace(`/antrean?${params}`, { scroll: false }));
  };
  return {
    ...paging,
    edit,
    setEdit,
    buat,
    setBuat,
    target,
    setTarget,
    catatan,
    setCatatan,
    tutup,
    kirim,
    gantiTab,
    router,
    sibuk,
    sesiHabis: h.sesiHabis,
  };
}
