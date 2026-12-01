"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { cariNikAction } from "@/lib/data/action/pesertaAction";
import { simpanPendaftaranAction } from "@/lib/data/action/pendaftaranAction";
import type { Dok, Jenis, Pendaftaran } from "@/lib/mock/types";
import { kosong } from "./pendaftaranStatus";
import { useLokasiPendaftaran } from "./useLokasiPendaftaran";

export function usePendaftaranForm(
  initial: Pendaftaran | null,
  onClose: () => void,
  perusahaan: Pendaftaran[],
) {
  const h = useHasilPeserta();
  const router = useRouter();
  const [f, setF] = useState<Pendaftaran>(initial ?? kosong);
  const lokasi = useLokasiPendaftaran(f, setF, perusahaan);
  const [ulang, setUlang] = useState(false);
  const [cari, setCari] = useState(false);
  const nikAktif = useRef(f.nik);
  const [sibuk, mulai] = useTransition();

  const set = <K extends keyof Pendaftaran>(k: K, v: Pendaftaran[K]) => {
    if (k === "nik" && typeof v === "string") {
      nikAktif.current = v;
      setCari(false);
      if (ulang) {
        setF({ ...kosong, nik: v });
        lokasi.setIsDepot(false);
        setUlang(false);
        return;
      }
    }
    setF((s) => ({ ...s, [k]: v }));
  };

  const cariNik = async () => {
    const nik = f.nik;
    if (f.id || !/^\d{16}$/.test(nik)) return;
    setCari(true);
    try {
      const hasil = await h.jalankan(() => cariNikAction(nik));
      if (nikAktif.current !== nik || !hasil.sukses || !hasil.data) return;
      const master = hasil.data;
      setF({ ...kosong, ...master, id: "", masterOnly: false });
      lokasi.setIsDepot(!!master.depot);
      setUlang(true);
    } finally {
      if (nikAktif.current === nik) setCari(false);
    }
  };

  const tutup = () => {
    router.refresh();
    onClose();
  };
  const simpanAktif = (jenis: Jenis, file: Dok) =>
    setF((s) => ({ ...s, dok: { ...s.dok, [jenis]: file } }));
  const simpan = () =>
    mulai(async () => {
      const hasil = await h.jalankan(() =>
        simpanPendaftaranAction(f.id || null, {
          ...f,
          depot: lokasi.isDepot ? f.depot : "",
        }),
      );
      if (!hasil.sukses) return;
      if (f.id) {
        h.notify("success", "Pendaftaran diperbarui", "Perubahan data pendaftaran disimpan.");
        tutup();
      } else {
        set("id", hasil.data);
        h.notify("success", "Pendaftaran disimpan", "Anda bisa mulai mengunggah dokumen.");
      }
    });

  return {
    f,
    set,
    cariNik,
    ulang,
    ...lokasi,
    simpan,
    simpanAktif,
    tutup,
    sibuk: sibuk || cari,
    sesiHabis: h.sesiHabis,
  };
}
