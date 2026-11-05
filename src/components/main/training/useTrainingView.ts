"use client";
import { useState } from "react";
import { usePagedSearch } from "@/hooks/usePagedSearch";
import { useToast } from "@/lib/context/ToastContext";
import type { Training, KelasItem } from "@/lib/mock/types";
import { useStore } from "@/lib/mock/useStore";
/** Daftar pelatihan setelah disimpan: baru di urutan atas, atau nama diperbarui. */
const susunTraining = (r: Training[], id: string, nama: string, baru: boolean): Training[] =>
  baru ? [{ id, nama }, ...r] : r.map((x) => (x.id === id ? { ...x, nama } : x));

/** Daftar kelas setelah disimpan; id kelas lama dipertahankan. */
const susunKelas = (r: KelasItem[], id: string, ks: string[]): KelasItem[] => {
  const lama = r.filter((k) => k.trainingId === id);
  return [
    ...r.filter((k) => k.trainingId !== id),
    ...ks.map(
      (n) => lama.find((k) => k.nama === n) ?? { id: crypto.randomUUID(), trainingId: id, nama: n },
    ),
  ];
};

/** State halaman pelatihan: pencarian, form tambah/edit, kelas, dan hapus. */
export function useTrainingView() {
  const { training, kelasList, permohonan, setTraining, setKelasList } = useStore();
  const { notify } = useToast();
  const [edit, setEdit] = useState<Training | "baru" | null>(null);
  const [nama, setNama] = useState("");
  const [ks, setKs] = useState<string[]>([]);
  const [kBaru, setKBaru] = useState("");
  const [hapus, setHapus] = useState<Training | null>(null);
  const kelasDari = (t: Training) => kelasList.filter((k) => k.trainingId === t.id);
  const dipakai = (t: string, k: string) =>
    permohonan.some((p) => p.training === t && p.kelas === k);
  const { data, filtered, page, setPage, totalPages, onSearch } = usePagedSearch(training, (t, q) =>
    `${t.nama} ${kelasDari(t)
      .map((k) => k.nama)
      .join(" ")}`
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  const buka = (t: Training | "baru") => {
    setNama(t === "baru" ? "" : t.nama);
    setKs(t === "baru" ? [] : kelasDari(t).map((k) => k.nama));
    setKBaru("");
    setEdit(t);
  };
  const tambahK = () => {
    const v = kBaru.trim();
    if (!v) return;
    if (ks.some((x) => x.toLowerCase() === v.toLowerCase())) {
      return notify("error", "Kelas sudah ada", "Gunakan nama kelas yang berbeda.");
    }
    setKs([...ks, v]);
    setKBaru("");
  };
  const hapusK = (k: string) => {
    if (edit && edit !== "baru" && dipakai(edit.nama, k)) {
      return notify("error", "Kelas dipakai", "Kelas ini dipakai oleh sebuah permohonan.");
    }
    setKs(ks.filter((x) => x !== k));
  };
  const simpan = () => {
    if (!nama.trim()) return notify("error", "Data belum lengkap", "Nama pelatihan wajib diisi.");
    const id = edit === "baru" || !edit ? crypto.randomUUID() : edit.id;
    const baru = edit === "baru";
    setTraining((r) => susunTraining(r, id, nama.trim(), baru));
    setKelasList((r) => susunKelas(r, id, ks));
    notify("success", "Berhasil", baru ? "Pelatihan ditambahkan." : "Pelatihan diperbarui.");
    setEdit(null);
  };
  const coba = (t: Training) =>
    kelasDari(t).some((k) => dipakai(t.nama, k.nama))
      ? notify("error", "Tidak bisa dihapus", "Ada kelas yang dipakai oleh permohonan.")
      : setHapus(t);
  const konfirmasiHapus = () => {
    setTraining((r) => r.filter((x) => x.id !== hapus!.id));
    setKelasList((r) => r.filter((k) => k.trainingId !== hapus!.id));
    setHapus(null);
    notify("success", "Berhasil", "Pelatihan dihapus.");
  };
  return {
    data,
    filtered,
    page,
    setPage,
    totalPages,
    onSearch,
    edit,
    hapus,
    setHapus,
    nama,
    setNama,
    ks,
    kBaru,
    setKBaru,
    tambahK,
    hapusK,
    buka,
    simpan,
    coba,
    konfirmasiHapus,
    kelasDari,
    tutupForm: () => setEdit(null),
  };
}
