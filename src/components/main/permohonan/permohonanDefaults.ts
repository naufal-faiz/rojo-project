import type { Permohonan } from "@/lib/mock/types";
/** Nilai awal form permohonan baru. */
export const kosong: Permohonan = {
  id: "",
  no: "",
  training: "",
  kelas: "",
  jenis: "PUBLIK",
  tipe: "OFFLINE",
  lokasi: "",
  penyelenggara: "WINA_KARYA_MULIA",
  sertifikasi: "KEMNAKER",
  sesi: [],
  status: "AKTIF",
  catatan: "",
};

/** Setter satu field form permohonan. */
export type SetField = <K extends keyof Permohonan>(k: K, v: Permohonan[K]) => void;

/** Opsi sertifikasi pada form permohonan. */
export const SERTIFIKASI = [
  { value: "KEMNAKER", label: "Kemnaker" },
  { value: "BNSP", label: "BNSP" },
  { value: "INTERNAL", label: "Internal" },
];

/** Opsi penyelenggara pada form permohonan. */
export const PENYELENGGARA = [
  { value: "WINA_KARYA_MULIA", label: "PT Wina Karya Mulia" },
  { value: "DELTA_INDONESIA", label: "Delta Indonesia" },
  { value: "LIMA_PRIMA_SOLUSINDO", label: "Lima Prima Solusindo" },
  { value: "ARTA_KARYA_AREFAA", label: "Arta Karya Arefaa" },
  { value: "LIK", label: "LIK" },
  { value: "ITC", label: "ITC" },
];
