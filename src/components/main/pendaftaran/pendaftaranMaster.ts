import { Pendaftaran, label } from "@/lib/mock/store";

/** Daftar peserta unik dari master; satu baris per NIK. */
export const daftarMaster = (rows: Pendaftaran[]) => {
  const m = new Map<string, Pendaftaran>();
  rows.forEach((r) => m.set(r.nik, r));
  return [...m.values()];
};

/** Daftar perusahaan unik (termasuk depot) untuk opsi pencarian. */
export const daftarPerusahaan = (rows: Pendaftaran[]) => {
  const map = new Map<string, Pendaftaran>();
  rows.forEach((r) => {
    if (r.perusahaan && !map.has(label(r))) map.set(label(r), r);
  });
  return [...map.values()];
};

/** Alamat kantor pusat (tanpa depot) untuk satu perusahaan. */
export const alamatPusat = (perusahaan: Pendaftaran[], nama: string) =>
  perusahaan.find((r) => r.perusahaan === nama && !r.depot)?.alamatUsaha ?? "";

/** Alamat depot / cabang untuk nama depot tertentu. */
export const alamatDepot = (perusahaan: Pendaftaran[], nama: string, depot: string) =>
  perusahaan.find((r) => r.perusahaan === nama && r.depot.toLowerCase() === depot.toLowerCase())
    ?.alamatUsaha ?? "";
