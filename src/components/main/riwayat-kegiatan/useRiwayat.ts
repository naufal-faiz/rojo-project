"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDaftarServer } from "@/components/main/common/useDaftarServer";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { hasilKegiatanAction } from "@/lib/data/action/hasilKegiatanAction";
import type { DaftarPermohonan } from "@/lib/data/bacaPermohonan";

const path = "/master/riwayat-kegiatan";

export function useRiwayat(daftar: DaftarPermohonan) {
  const router = useRouter();
  const paging = useDaftarServer(path, daftar.query);
  const pesan = useHasilPeserta("HASIL_GAGAL_DISIMPAN");
  const [sibuk, setSibuk] = useState<string | null>(null);

  const setAktif = (id?: string) => {
    const params = new URLSearchParams();
    if (daftar.query) params.set("q", daftar.query);
    if (daftar.page > 1) params.set("page", String(daftar.page));
    if (id) params.set("kelola", id);
    router.replace(`${path}?${params}`, { scroll: false });
  };

  const simpan = async (id: string, form: FormData) => {
    setSibuk(id);
    const hasil = await pesan.jalankan(() => hasilKegiatanAction(id, form));
    setSibuk(null);
    if (hasil.sukses) pesan.notify("success", "Hasil tersimpan", "Data peserta diperbarui.");
  };

  return { ...paging, setAktif, simpan, sibuk, sesiHabis: pesan.sesiHabis };
}
