import type { KodeGalat } from "./galat";

export type TargetZip = { tipe: "PESERTA" | "PERMOHONAN"; targetId: string };
export type TugasZip = TargetZip & {
  id: string;
  status: "ANTRE" | "BERJALAN" | "SELESAI" | "GAGAL" | "DIBATALKAN";
  totalFile: number;
  fileSelesai: number;
  percent: number;
  tahap: string;
  kode: KodeGalat | null;
  dibuat: string;
};
