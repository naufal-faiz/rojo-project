"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useDaftarServer } from "@/components/main/common/useDaftarServer";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { hasilKegiatanAction } from "@/lib/data/action/hasilKegiatanAction";
import type { DaftarPermohonan } from "@/lib/data/bacaPermohonan";

const path = "/master/riwayat-kegiatan";

export function useRiwayat(daftar: DaftarPermohonan) {
  const idAktif = useSearchParams().get("kelola");
  const paging = useDaftarServer(path, daftar.query);
  const pesan = useHasilPeserta("HASIL_GAGAL_DISIMPAN");
  const [sibuk, setSibuk] = useState<string | null>(null);

  const setAktif = (id?: string) => {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("kelola", id);
    else url.searchParams.delete("kelola");
    window.history.replaceState(null, "", url);
  };

  const simpan = async (id: string, form: FormData) => {
    setSibuk(id);
    const hasil = await pesan.jalankan(() => hasilKegiatanAction(id, form));
    setSibuk(null);
    if (hasil.sukses) pesan.notify("success", "Hasil tersimpan", "Data peserta diperbarui.");
  };

  return { ...paging, idAktif, setAktif, simpan, sibuk, sesiHabis: pesan.sesiHabis };
}
