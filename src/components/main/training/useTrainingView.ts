"use client";

import { useState } from "react";
import type { BarisPelatihan, DraftKelas } from "@/lib/data/pelatihanTypes";
import { useHasilPelatihan } from "./useHasilPelatihan";
import {
  pulihkanKelasAction,
  simpanPelatihanAction,
  ubahPelatihanAction,
} from "@/lib/data/action/trainingAction";

export function useTrainingView() {
  const { notify, sesiHabis, sibuk, mulai, jalankan, pulihkan } = useHasilPelatihan();
  const [edit, setEdit] = useState<BarisPelatihan | "baru" | null>(null);
  const [nama, setNama] = useState("");
  const [ks, setKs] = useState<DraftKelas[]>([]);
  const [kBaru, setKBaru] = useState("");
  const [hapus, setHapus] = useState<BarisPelatihan | null>(null);
  const [konfirmasiKelas, setKonfirmasiKelas] = useState(false);

  const buka = (row: BarisPelatihan | "baru") => {
    setNama(row === "baru" ? "" : row.nama);
    setKs(row === "baru" ? [] : row.kelas);
    setKBaru("");
    setEdit(row);
  };

  const simpan = () =>
    mulai(async () => {
      if (!edit) return;
      const id = edit === "baru" ? null : edit.id;
      const versi = edit === "baru" ? null : edit.versi;
      const hasil = await jalankan(() => simpanPelatihanAction(id, versi, nama, ks));
      setKonfirmasiKelas(false);
      if (!hasil.sukses) return;
      setEdit(null);
      const { diarsipkan, waktuHapus } = hasil;
      const aksi =
        id && diarsipkan?.length && waktuHapus
          ? {
              label: "Urungkan hapus kelas",
              run: () =>
                pulihkan(
                  () => pulihkanKelasAction(id, diarsipkan, waktuHapus),
                  "Kelas dikembalikan ke pelatihan.",
                ),
            }
          : undefined;
      notify("success", "Pelatihan tersimpan", "Perubahan sudah tersimpan.", aksi);
    });

  const mintaSimpan = () => {
    if (edit && edit !== "baru" && edit.kelas.some((k) => !ks.some((row) => row.id === k.id))) {
      setKonfirmasiKelas(true);
    } else simpan();
  };

  const konfirmasiHapus = () =>
    mulai(async () => {
      if (!hapus) return;
      const { id } = hapus;
      const hasil = await jalankan(() => ubahPelatihanAction(id, true));
      setHapus(null);
      if (!hasil.sukses) return;
      notify("success", "Pelatihan dihapus", "Pelatihan dipindahkan dari daftar aktif.", {
        label: "Urungkan",
        run: () =>
          pulihkan(
            () => ubahPelatihanAction(id, false, hasil.waktuHapus),
            "Pelatihan kembali ke daftar aktif.",
          ),
      });
    });

  return {
    edit,
    nama,
    setNama,
    ks,
    setKs,
    kBaru,
    setKBaru,
    hapus,
    setHapus,
    buka,
    simpan,
    mintaSimpan,
    konfirmasiHapus,
    konfirmasiKelas,
    setKonfirmasiKelas,
    sesiHabis,
    sibuk,
    tutupForm: () => setEdit(null),
  };
}
