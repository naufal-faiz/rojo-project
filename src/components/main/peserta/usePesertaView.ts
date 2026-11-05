"use client";
import { useMemo, useState } from "react";
import { usePagedSearch } from "@/hooks/usePagedSearch";
import { useToast } from "@/lib/context/ToastContext";
import type { Pendaftaran } from "@/lib/mock/types";
import { label } from "@/lib/mock/pendaftaranHelpers";
import { useStore } from "@/lib/mock/useStore";
/** State halaman master peserta: pencarian, detail, dan hapus. */
export function usePesertaView() {
  const { rows, setRows } = useStore();
  const { notify } = useToast();
  const [edit, setEdit] = useState<Pendaftaran | null>(null);
  const [tambah, setTambah] = useState(false);
  const [hapus, setHapus] = useState<Pendaftaran | null>(null);
  const master = useMemo(() => {
    const m = new Map<string, Pendaftaran>();
    [...rows].reverse().forEach((r) => m.set(r.nik, r));
    return [...m.values()];
  }, [rows]);
  const { data, filtered, page, setPage, totalPages, onSearch } = usePagedSearch(master, (m, q) =>
    `${m.nama} ${m.nik} ${label(m)}`.toLowerCase().includes(q.toLowerCase()),
  );
  const jumlahPelatihan = (nik: string) =>
    rows.filter((r) => r.nik === nik && r.permohonanId).length;
  const coba = (m: Pendaftaran) =>
    rows.some((r) => r.nik === m.nik && r.permohonanId)
      ? notify(
          "error",
          "Tidak bisa dihapus",
          "Peserta tercatat di permohonan. Keluarkan dulu dari permohonan.",
        )
      : setHapus(m);
  const konfirmasiHapus = () => {
    setRows((r) => r.filter((x) => x.nik !== hapus!.nik));
    setHapus(null);
    notify("success", "Berhasil", "Peserta dihapus.");
  };
  return {
    data,
    filtered,
    page,
    setPage,
    totalPages,
    onSearch,
    edit,
    setEdit,
    tambah,
    setTambah,
    hapus,
    setHapus,
    jumlahPelatihan,
    coba,
    konfirmasiHapus,
  };
}
