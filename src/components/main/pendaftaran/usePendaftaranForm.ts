"use client";
import { useMemo, useState } from "react";
import { useToast } from "@/lib/context/ToastContext";
import { useStore, Pendaftaran, label } from "@/lib/mock/store";
import { kosong } from "./pendaftaranStatus";
import { daftarMaster, daftarPerusahaan, alamatDepot, alamatPusat } from "./pendaftaranMaster";
import { usePendaftaranDokumen } from "./usePendaftaranDokumen";

/**
 * State form pendaftaran: data diri, perusahaan, dan penyimpanan.
 * `onClose` dipanggil setelah data tersimpan.
 */
export function usePendaftaranForm(initial: Pendaftaran | null, onClose: () => void) {
  const { rows, add, update } = useStore();
  const { notify } = useToast();
  const [f, setF] = useState<Pendaftaran>(initial ?? kosong);
  const [isDepot, setIsDepot] = useState(!!f.depot);
  const [ulang, setUlang] = useState(false);
  const set = <K extends keyof Pendaftaran>(k: K, v: Pendaftaran[K]) => {
    setF((s) => ({ ...s, [k]: v }));
  };
  const { pending, ganti, setGanti, pilihFile, batalkanGanti, lepasFileLama } =
    usePendaftaranDokumen(f, set);
  const master = useMemo(() => daftarMaster(rows), [rows]);
  const perusahaan = useMemo(() => daftarPerusahaan(rows), [rows]);
  const pilihPerusahaan = (value: string) => {
    const match = perusahaan.find((r) => label(r) === value);
    setF((s) => ({
      ...s,
      perusahaan: match?.perusahaan ?? value,
      depot: match?.depot ?? "",
      alamatUsaha: match?.alamatUsaha ?? "",
    }));
    setIsDepot(!!match?.depot);
  };
  const q = f.nama.toLowerCase();
  const saran =
    !initial && !ulang && q.length >= 2
      ? master.filter((m) => m.nama.toLowerCase().includes(q) || m.nik.includes(q)).slice(0, 5)
      : [];
  const nikDup = !initial && !ulang && f.nik.length === 16 && master.some((m) => m.nik === f.nik);
  const pilih = (m: Pendaftaran) => {
    const dok = { ...m.dok };
    delete dok.PAKTA;
    setF({ ...kosong, ...m, id: "", dok, status: "DRAFT", catatan: "" });
    setIsDepot(!!m.depot);
    setUlang(true);
  };
  const toggleDepot = (checked: boolean) => {
    setIsDepot(checked);
    setF((s) => ({
      ...s,
      depot: "",
      alamatUsaha: checked ? "" : alamatPusat(perusahaan, s.perusahaan),
    }));
  };
  const ubahDepot = (v: string) => {
    setF((s) => ({ ...s, depot: v, alamatUsaha: alamatDepot(perusahaan, s.perusahaan, v) }));
  };
  const simpan = () => {
    if (!/^\d{16}$/.test(f.nik)) {
      return notify("error", "NIK tidak valid", "NIK harus 16 digit angka.");
    }
    if (!f.nama || !f.tempatLahir || !f.tglLahir) {
      return notify("error", "Data belum lengkap", "Nama, tempat dan tanggal lahir wajib diisi.");
    }
    if (Object.keys(pending).length) setGanti(true);
    else final();
  };
  const final = () => {
    lepasFileLama();
    const data = {
      ...f,
      dok: { ...f.dok, ...pending },
      depot: isDepot ? f.depot : "",
      alamatUsaha: f.alamatUsaha?.trim() || null,
    };
    if (initial) update(initial.id, data);
    else add(data);
    notify("success", "Berhasil", initial ? "Pendaftaran diperbarui." : "Peserta didaftarkan.");
    onClose();
  };
  return {
    f,
    set,
    pending,
    isDepot,
    ganti,
    setGanti,
    ulang,
    initial,
    saran,
    nikDup,
    perusahaan,
    pilihPerusahaan,
    pilih,
    pilihFile,
    batalkanGanti,
    toggleDepot,
    ubahDepot,
    simpan,
    final,
  };
}
