import type { Pendaftaran } from "@/lib/mock/types";
import type { KodeGalat } from "./galat";

export type InputPeserta = Pick<
  Pendaftaran,
  | "nik"
  | "nama"
  | "tempatLahir"
  | "tglLahir"
  | "jenisKelamin"
  | "hp"
  | "alamat"
  | "perusahaan"
  | "depot"
  | "alamatUsaha"
  | "jabatan"
>;
export type HasilData<T = undefined> =
  { sukses: true; data: T } | { sukses: false; kode: KodeGalat };

export function bersihkanPeserta(input: InputPeserta) {
  const { nik, nama, tempatLahir, tglLahir, jenisKelamin } = input;
  if (typeof nik !== "string" || !/^\d{16}$/.test(nik)) return "NIK_TIDAK_VALID" as const;
  const hari = typeof tglLahir === "string" ? tglLahir : "";
  const tanggalLahir = new Date(hari + "T00:00:00.000Z");
  if (
    typeof nama !== "string" ||
    !nama.trim() ||
    typeof tempatLahir !== "string" ||
    !tempatLahir.trim() ||
    !/^\d{4}-\d{2}-\d{2}$/.test(hari) ||
    isNaN(tanggalLahir.valueOf()) ||
    tanggalLahir.toISOString().slice(0, 10) !== hari ||
    (jenisKelamin !== "L" && jenisKelamin !== "P")
  )
    return "IDENTITAS_WAJIB" as const;
  const opsional = (v?: string | null) => (typeof v === "string" ? v.trim() || null : null);
  return {
    nik,
    nama: nama.trim(),
    tempatLahir: tempatLahir.trim(),
    tanggalLahir,
    jenisKelamin,
    noHp: opsional(input.hp),
    alamat: opsional(input.alamat),
    jabatan: opsional(input.jabatan),
    perusahaan: opsional(input.perusahaan),
    depot: opsional(input.depot),
    alamatUsaha: opsional(input.alamatUsaha),
  };
}
