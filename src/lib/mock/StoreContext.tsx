"use client";
import React, { createContext, useState } from "react";
import { pendaftaranSeed } from "./seed/pendaftaranSeed";
import { permohonanSeed } from "./seed/permohonanSeed";
import { kelasSeed, trainingSeed } from "./seed/trainingSeed";
import {
  batalkanPermohonan,
  hapusPendaftaran,
  keluarkanPeserta,
  lepasPesertaPermohonan,
  pilihPeserta,
  tambahPendaftaran,
  tambahPermohonan,
  ubahPendaftaran,
} from "./storeActions";
import type { KelasItem, Pendaftaran, Permohonan, Training } from "./types";

type SetS<T> = React.Dispatch<React.SetStateAction<T>>;

export type Store = {
  rows: Pendaftaran[];
  permohonan: Permohonan[];
  training: Training[];
  kelasList: KelasItem[];
  setRows: SetS<Pendaftaran[]>;
  setTraining: SetS<Training[]>;
  setKelasList: SetS<KelasItem[]>;
  add: (p: Pendaftaran) => void;
  update: (id: string, patch: Partial<Pendaftaran>) => void;
  remove: (id: string) => void;
  addP: (p: Permohonan) => void;
  pilihPeserta: (pid: string, ids: string[]) => void;
  keluarkan: (id: string) => void;
  batalkan: (pid: string) => void;
};

const noop = () => {};

export const Ctx = createContext<Store>({
  rows: [],
  permohonan: [],
  training: [],
  kelasList: [],
  setRows: noop,
  setTraining: noop,
  setKelasList: noop,
  add: noop,
  update: noop,
  remove: noop,
  addP: noop,
  pilihPeserta: noop,
  keluarkan: noop,
  batalkan: noop,
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [rows, setRows] = useState<Pendaftaran[]>(pendaftaranSeed);
  const [permohonan, setP] = useState<Permohonan[]>(permohonanSeed);
  const [training, setTraining] = useState<Training[]>(trainingSeed);
  const [kelasList, setKelasList] = useState<KelasItem[]>(kelasSeed);
  const v: Store = {
    rows,
    permohonan,
    training,
    kelasList,
    setRows,
    setTraining,
    setKelasList,
    add: (p) => setRows(tambahPendaftaran(p)),
    update: (id, patch) => setRows(ubahPendaftaran(id, patch)),
    remove: (id) => setRows(hapusPendaftaran(id)),
    addP: (p) => setP(tambahPermohonan(p)),
    pilihPeserta: (pid, ids) => setRows(pilihPeserta(pid, ids)),
    keluarkan: (id) => setRows(keluarkanPeserta(id)),
    batalkan: (pid) => {
      setP(batalkanPermohonan(pid));
      setRows(lepasPesertaPermohonan(pid));
    },
  };
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
