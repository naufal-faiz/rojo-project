import type { KodeGalat } from "./galat";

export type DraftKelas = { id?: string; nama: string };
export type BarisPelatihan = {
  id: string;
  nama: string;
  versi: string;
  kelas: { id: string; nama: string; trainingId: string }[];
};

export type DaftarPelatihan = {
  rows: BarisPelatihan[];
  totalItems: number;
  totalPages: number;
  page: number;
  query: string;
};

export type HasilPelatihan =
  { sukses: true; diarsipkan?: string[]; waktuHapus?: string } | { sukses: false; kode: KodeGalat };
