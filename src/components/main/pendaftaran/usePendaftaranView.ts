"use client";
import { useState } from "react";
import { usePagedSearch } from "@/hooks/usePagedSearch";
import { useToast } from "@/lib/context/ToastContext";
import type { Pendaftaran } from "@/lib/mock/types";
import { label, kurang } from "@/lib/mock/pendaftaranHelpers";
import { useStore } from "@/lib/mock/useStore";
/** State halaman pendaftaran: pencarian, form, dan konfirmasi. */
export function usePendaftaranView() {
  const { rows: semua, update, remove } = useStore();
  const rows = semua.filter((r) => !r.masterOnly && r.status !== "DIPAKAI");
  const { notify } = useToast();
  const [edit, setEdit] = useState<Pendaftaran | "baru" | null>(null);
  const [lengkapId, setLengkapId] = useState<string | null>(null);
  const [hapusId, setHapusId] = useState<string | null>(null);
  const { data, filtered, page, setPage, totalPages, onSearch } = usePagedSearch(rows, (r, q) =>
    `${r.nama} ${r.nik} ${label(r)}`.toLowerCase().includes(q.toLowerCase()),
  );
  const tandai = (r: Pendaftaran) => {
    const k = kurang(r);
    if (k.length) notify("error", "Belum bisa ditandai lengkap", `Kurang: ${k.join(", ")}.`);
    else setLengkapId(r.id);
  };
  const konfirmasiLengkap = () => {
    update(lengkapId!, { status: "SIAP", catatan: "" });
    setLengkapId(null);
    notify("success", "Berhasil", "Peserta masuk antrean.");
  };
  const konfirmasiHapus = () => {
    remove(hapusId!);
    setHapusId(null);
    notify("success", "Berhasil", "Pendaftaran dihapus.");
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
    lengkapId,
    setLengkapId,
    hapusId,
    setHapusId,
    tandai,
    konfirmasiLengkap,
    konfirmasiHapus,
  };
}
