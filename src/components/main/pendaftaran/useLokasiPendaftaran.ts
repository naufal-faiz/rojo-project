"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import type { Pendaftaran } from "@/lib/mock/types";
import { alamatDepot, alamatPusat, patchPerusahaan } from "./pendaftaranMaster";

export function useLokasiPendaftaran(
  f: Pendaftaran,
  setF: Dispatch<SetStateAction<Pendaftaran>>,
  perusahaan: Pendaftaran[],
) {
  const [isDepot, setIsDepot] = useState(!!f.depot);

  const pilihPerusahaan = (value: string) => {
    const hasil = patchPerusahaan(perusahaan, value);
    setF((s) => ({ ...s, ...hasil.patch }));
    setIsDepot(hasil.isDepot);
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
  return { isDepot, setIsDepot, pilihPerusahaan, toggleDepot, ubahDepot };
}
