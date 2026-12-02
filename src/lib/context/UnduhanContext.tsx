"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import type { TargetZip, TugasZip } from "@/lib/data/zipTypes";
import { pesanGalat, type KodeGalat } from "@/lib/data/galat";
import { apiUnduhan } from "./apiUnduhan";
import { tugasAktif, useToastUnduhan } from "./useToastUnduhan";
import { useToast } from "./ToastContext";

const Context = createContext<{
  daftar: TugasZip[];
  statusDaftar: "memuat" | "siap" | "gagal";
  mulai: (target: TargetZip) => void;
  unduh: (id: string) => void;
}>({
  daftar: [],
  statusDaftar: "memuat",
  mulai: () => {},
  unduh: () => {},
});

export const useUnduhan = () => useContext(Context);

export function UnduhanProvider({ children }: { children: React.ReactNode }) {
  const [daftar, setDaftar] = useState<TugasZip[]>([]);
  const [statusDaftar, setStatusDaftar] = useState<"memuat" | "siap" | "gagal">("memuat");
  const [sesiHabis, setSesiHabis] = useState(false);
  const { notify } = useToast();
  const tampilkan = useRef<(t: TugasZip, baru?: boolean) => void>(() => {});
  const lapor = useCallback(
    (kode: KodeGalat) => {
      if (kode === "SESI_HABIS") setSesiHabis(true);
      else notify("error", "Unduhan ZIP", pesanGalat[kode]);
    },
    [notify],
  );

  const unduh = useCallback(
    async (id: string) => {
      const hasil = await apiUnduhan<string>(`/${id}`);
      if (hasil.sukses) window.location.assign(hasil.data);
      else lapor(hasil.kode);
    },
    [lapor],
  );

  const mulai = useCallback(
    async (target: TargetZip) => {
      const hasil = await apiUnduhan<TugasZip>("", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipe: target.tipe, targetId: target.targetId }),
      });
      if (!hasil.sukses) return lapor(hasil.kode);
      const tugas = hasil.data;
      setDaftar((s) => [tugas, ...s.filter((t) => t.id !== tugas.id)]);
      tampilkan.current(tugas, true);
    },
    [lapor],
  );

  const batal = useCallback(
    async (id: string) => {
      const hasil = await apiUnduhan<null>(`/${id}`, { method: "DELETE" });
      if (!hasil.sukses) return lapor(hasil.kode);
      const daftar = await apiUnduhan<TugasZip[]>();
      if (!daftar.sukses) return;
      setDaftar(daftar.data);
      daftar.data.forEach((t) => tampilkan.current(t));
    },
    [lapor],
  );

  const toast = useToastUnduhan(batal, unduh, mulai);
  useEffect(() => {
    tampilkan.current = toast;
  }, [toast]);
  const aktif = daftar.some(tugasAktif);
  useEffect(() => {
    let hidup = true;
    let timer: ReturnType<typeof setTimeout>;
    const baca = async () => {
      const hasil = await apiUnduhan<TugasZip[]>();
      if (!hidup) return;
      if (hasil.sukses) {
        setStatusDaftar("siap");
        setDaftar(hasil.data);
        hasil.data.forEach((t) => tampilkan.current(t));
      } else {
        setStatusDaftar("gagal");
        if (hasil.kode === "SESI_HABIS") {
          if (aktif) lapor(hasil.kode);
          return;
        }
      }
      timer = setTimeout(baca, aktif ? 1000 : 10000);
    };
    void baca();
    return () => {
      hidup = false;
      clearTimeout(timer);
    };
  }, [aktif, lapor]);

  return (
    <Context.Provider value={{ daftar, statusDaftar, mulai, unduh }}>
      {children}
      {sesiHabis && <SesiHabisDialog />}
    </Context.Provider>
  );
}
