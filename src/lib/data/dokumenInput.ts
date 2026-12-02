import type { Jenis } from "@/lib/mock/types";

export const batasDokumen = 3 * 1024 * 1024;
export const jenisDrive = {
  KTP: "KTP",
  IJAZAH: "IJAZAH",
  PAS_FOTO: "PAS_FOTO",
  SURAT_KERJA: "SURAT_KERJA",
  PAKTA: "PAKTA_INTEGRITAS",
  SERTIFIKAT: "SERTIFIKAT",
} as const satisfies Record<Jenis | "SERTIFIKAT", string>;

export type JenisUnggahan = keyof typeof jenisDrive;

export function cekFileDokumen(file: { name: string; size: number; type: string }) {
  if (file.size > batasDokumen) return "FILE_TERLALU_BESAR" as const;
  const cocok =
    (file.type === "image/png" && /\.png$/i.test(file.name)) ||
    (file.type === "image/jpeg" && /\.jpe?g$/i.test(file.name)) ||
    (file.type === "application/pdf" && /\.pdf$/i.test(file.name));
  if (!file.size || !cocok) return "FORMAT_FILE_DITOLAK" as const;
  return null;
}

export function cocokIsiDokumen(mime: string, bytes: Uint8Array) {
  const awalan: Record<string, number[]> = {
    "image/png": [137, 80, 78, 71, 13, 10, 26, 10],
    "image/jpeg": [255, 216, 255],
    "application/pdf": [37, 80, 68, 70, 45],
  };
  return awalan[mime]?.every((nilai, index) => nilai === bytes[index]) ?? false;
}

export const idValid = (id: unknown): id is string =>
  typeof id === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
