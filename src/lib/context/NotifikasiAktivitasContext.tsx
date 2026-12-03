"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import type { DaftarNotifikasiAktivitas } from "@/lib/data/notifikasiAktivitasTypes";

type Konteks = {
  data: DaftarNotifikasiAktivitas;
  status: "memuat" | "gagal" | "siap";
  sibuk: boolean;
  tandai: (id?: string) => Promise<boolean>;
};

const Context = createContext<Konteks>({
  data: { daftar: [], belumDibaca: 0 },
  status: "memuat",
  sibuk: false,
  tandai: async () => false,
});

export const useNotifikasiAktivitas = () => useContext(Context);

export function NotifikasiAktivitasProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DaftarNotifikasiAktivitas>({ daftar: [], belumDibaca: 0 });
  const [status, setStatus] = useState<Konteks["status"]>("memuat");
  const [sibuk, setSibuk] = useState(false);
  const bacaAktif = useRef<AbortController | null>(null);
  const h = useHasilPeserta("NOTIFIKASI_GAGAL_DISIMPAN");

  const baca = useCallback(async () => {
    bacaAktif.current?.abort();
    const controller = new AbortController();
    bacaAktif.current = controller;
    try {
      const r = await fetch("/api/notifikasi", { signal: controller.signal, cache: "no-store" });
      if (!r.ok) throw Error("Riwayat tidak tersedia.");
      const hasil = await r.json();
      if (!controller.signal.aborted) {
        setData(hasil.data);
        setStatus("siap");
      }
    } catch {
      if (!controller.signal.aborted) setStatus("gagal");
    }
  }, []);

  useEffect(() => {
    const pertama = setTimeout(() => void baca(), 0);
    const timer = setInterval(() => {
      if (!document.hidden) void baca();
    }, 10000);
    window.addEventListener("focus", baca);
    return () => {
      clearTimeout(pertama);
      bacaAktif.current?.abort();
      clearInterval(timer);
      window.removeEventListener("focus", baca);
    };
  }, [baca]);

  const tandai = async (id?: string) => {
    if (sibuk) return false;
    setSibuk(true);
    const hasil = await h.jalankan(async () => {
      const r = await fetch("/api/notifikasi", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { id } : { semua: true }),
      });
      return r.json();
    });
    if (hasil.sukses) await baca();
    setSibuk(false);
    return hasil.sukses;
  };

  return (
    <Context.Provider value={{ data, status, sibuk, tandai }}>
      {children}
      {h.sesiHabis && <SesiHabisDialog />}
    </Context.Provider>
  );
}
