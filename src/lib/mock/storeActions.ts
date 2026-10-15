import type { Pendaftaran, Permohonan } from "./types";

/** Melepas peserta dari permohonan sehingga kembali ke antrean. */
export const lepasDariPermohonan = (x: Pendaftaran): Pendaftaran => ({
  ...x,
  status: "SIAP",
  permohonanId: undefined,
  hasil: undefined,
  sertifikat: undefined,
});

/** Menambah pendaftaran di urutan paling atas. */
export const tambahPendaftaran =
  (p: Pendaftaran) =>
  (rows: Pendaftaran[]): Pendaftaran[] => [{ ...p, id: crypto.randomUUID() }, ...rows];

/** Mengubah sebagian isi satu pendaftaran. */
export const ubahPendaftaran =
  (id: string, patch: Partial<Pendaftaran>) =>
  (rows: Pendaftaran[]): Pendaftaran[] =>
    rows.map((x) => (x.id === id ? { ...x, ...patch } : x));

/** Menghapus satu pendaftaran. */
export const hapusPendaftaran =
  (id: string) =>
  (rows: Pendaftaran[]): Pendaftaran[] =>
    rows.filter((x) => x.id !== id);

/** Menambah permohonan di urutan paling atas. */
export const tambahPermohonan =
  (p: Permohonan) =>
  (rows: Permohonan[]): Permohonan[] => [{ ...p, id: p.id || crypto.randomUUID() }, ...rows];

/** Menandai peserta terpilih sebagai DIPAKAI pada satu permohonan. */
export const pilihPeserta =
  (pid: string, ids: string[]) =>
  (rows: Pendaftaran[]): Pendaftaran[] =>
    rows.map((x) => (ids.includes(x.id) ? { ...x, status: "DIPAKAI", permohonanId: pid } : x));

/** Mengeluarkan satu peserta dari permohonannya. */
export const keluarkanPeserta =
  (id: string) =>
  (rows: Pendaftaran[]): Pendaftaran[] =>
    rows.map((x) => (x.id === id ? lepasDariPermohonan(x) : x));

/** Mengubah status satu permohonan menjadi DIBATALKAN. */
export const batalkanPermohonan =
  (pid: string) =>
  (rows: Permohonan[]): Permohonan[] =>
    rows.map((x) => (x.id === pid ? { ...x, status: "DIBATALKAN" } : x));

/** Mengembalikan seluruh peserta satu permohonan yang dibatalkan ke antrean. */
export const lepasPesertaPermohonan =
  (pid: string) =>
  (rows: Pendaftaran[]): Pendaftaran[] =>
    rows.map((x) => (x.permohonanId === pid ? lepasDariPermohonan(x) : x));
