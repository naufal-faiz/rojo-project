"use client";

import { useState } from "react";
import { useDaftarServer } from "@/components/main/common/useDaftarServer";
import { useStatusPeserta } from "@/components/main/common/useStatusPeserta";
import { ubahPesertaAction } from "@/lib/data/action/pesertaAction";
import type { Pendaftaran } from "@/lib/mock/types";

export function usePesertaView(query: string) {
  const daftar = useDaftarServer("/master/peserta", query);
  const h = useStatusPeserta();
  const [edit, setEdit] = useState<Pendaftaran | "baru" | null>(null);
  const [hapus, setHapus] = useState<Pendaftaran | null>(null);

  const konfirmasiHapus = () => {
    if (!hapus) return;
    h.hapusData(
      () => ubahPesertaAction(hapus.id),
      (waktu) => ubahPesertaAction(hapus.id, waktu),
      "Peserta",
      () => setHapus(null),
    );
  };

  return {
    ...daftar,
    edit,
    setEdit,
    hapus,
    setHapus,
    konfirmasiHapus,
    sesiHabis: h.sesiHabis,
    sibuk: h.sibuk,
  };
}
