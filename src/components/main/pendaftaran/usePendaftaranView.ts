"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDaftarServer } from "@/components/main/common/useDaftarServer";
import { useStatusPeserta } from "@/components/main/common/useStatusPeserta";
import { statusPendaftaranAction } from "@/lib/data/action/pendaftaranAction";
import type { Pendaftaran } from "@/lib/mock/types";

export function usePendaftaranView(query: string) {
  const daftar = useDaftarServer("/pendaftaran", query);
  const router = useRouter();
  const h = useStatusPeserta();
  const [edit, setEdit] = useState<Pendaftaran | "baru" | null>(null);
  const [lengkapId, setLengkapId] = useState<string | null>(null);
  const [hapusId, setHapusId] = useState<string | null>(null);

  const konfirmasiLengkap = () =>
    h.mulai(async () => {
      if (!lengkapId) return;
      const hasil = await h.jalankan(() => statusPendaftaranAction(lengkapId, "lengkap"));
      setLengkapId(null);
      if (hasil.sukses)
        h.notify("success", "Pendaftaran siap", "Peserta masuk antrean.", {
          label: "Lihat di antrean",
          run: () => router.push("/antrean"),
        });
    });
  const konfirmasiHapus = () => {
    if (!hapusId) return;
    h.hapusData(
      () => statusPendaftaranAction(hapusId, "hapus"),
      (waktu) => statusPendaftaranAction(hapusId, "pulihkan", waktu),
      "Pendaftaran",
      () => setHapusId(null),
    );
  };

  return {
    ...daftar,
    edit,
    setEdit,
    lengkapId,
    setLengkapId,
    hapusId,
    setHapusId,
    konfirmasiLengkap,
    konfirmasiHapus,
    sesiHabis: h.sesiHabis,
    sibuk: h.sibuk,
  };
}
