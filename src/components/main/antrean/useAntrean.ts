"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePagedSearch } from "@/hooks/usePagedSearch";
import { useToast } from "@/lib/context/ToastContext";
import type { Pendaftaran } from "@/lib/mock/types";
import { label } from "@/lib/mock/pendaftaranHelpers";
import { useStore } from "@/lib/mock/useStore";
export type Tab = "SIAP" | "DIKEMBALIKAN";

/** State halaman antrean: tab, pencarian, buat permohonan, dan pengembalian. */
export function useAntrean() {
  const { rows, update } = useStore();
  const { notify } = useToast();
  const router = useRouter();
  const [buat, setBuat] = useState(false);
  const [tab, setTab] = useState<Tab>("SIAP");
  const [target, setTarget] = useState<Pendaftaran | null>(null);
  const [catatan, setCatatan] = useState("");
  const count = (s: Tab) => rows.filter((r) => r.status === s).length;
  const { data, filtered, page, setPage, totalPages, onSearch } = usePagedSearch(
    rows,
    (r, q) =>
      r.status === tab && `${r.nama} ${r.nik} ${label(r)}`.toLowerCase().includes(q.toLowerCase()),
  );
  const kirim = () => {
    if (!catatan.trim()) {
      return notify("error", "Catatan wajib diisi", "Tulis alasan pengembalian untuk Anggi.");
    }
    update(target!.id, { status: "DIKEMBALIKAN", catatan: catatan.trim() });
    notify("success", "Berhasil", "Pendaftaran dikembalikan dengan catatan.");
    setTarget(null);
    setCatatan("");
  };
  const gantiTab = (t: Tab) => {
    setTab(t);
    setPage(1);
  };
  const unduh = (r: Pendaftaran) =>
    notify("info", "Unduh ZIP", `ZIP ${r.nama}.zip aktif setelah terhubung ke Supabase Storage.`);
  return {
    data,
    filtered,
    page,
    setPage,
    totalPages,
    onSearch,
    buat,
    setBuat,
    tab,
    gantiTab,
    target,
    setTarget,
    catatan,
    setCatatan,
    count,
    kirim,
    unduh,
    router,
  };
}
