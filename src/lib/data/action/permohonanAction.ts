"use server";

import { revalidatePath } from "next/cache";
import { galatIzin } from "@/lib/data/sesiAksi";
import { idValid } from "@/lib/data/dokumenInput";
import type { HasilData } from "@/lib/data/pesertaInput";
import type { InputPermohonan } from "@/lib/data/permohonanInput";
import { simpanPermohonan } from "@/lib/data/simpanPermohonan";
import { ubahPesertaPermohonan } from "@/lib/data/pesertaPermohonan";
import type { KodeGalat } from "@/lib/data/galat";

async function jalankan<T>(
  aksi: () => Promise<HasilData<T>>,
  duplikat: KodeGalat,
): Promise<HasilData<T>> {
  const akses = await galatIzin("kelola_permohonan");
  if (akses) return { sukses: false, kode: akses };
  try {
    const hasil = await aksi();
    if (hasil.sukses) {
      for (const path of ["/permohonan", "/antrean", "/pendaftaran", "/master/peserta"])
        revalidatePath(path);
    }
    return hasil;
  } catch (error) {
    const kode = error instanceof Error && "code" in error ? error.code : null;
    if (kode === "P2002") return { sukses: false, kode: duplikat };
    if (kode === "P2034") return { sukses: false, kode: "DATA_BERUBAH" };
    return { sukses: false, kode: "PERMOHONAN_GAGAL_DISIMPAN" };
  }
}

export async function simpanPermohonanAction(id: string | null, input: InputPermohonan) {
  return jalankan<string>(async () => {
    if (id !== null && !idValid(id)) return { sukses: false, kode: "PERMOHONAN_TIDAK_AKTIF" };
    return simpanPermohonan(id, input);
  }, "NOMOR_PERMOHONAN_DUPLIKAT");
}

export async function pesertaPermohonanAction(
  id: string,
  aksi: "tambah" | "keluarkan" | "batal",
  daftar: string[] = [],
) {
  return jalankan<undefined>(async () => {
    if (!idValid(id) || !["tambah", "keluarkan", "batal"].includes(aksi)) {
      return { sukses: false, kode: "PERMOHONAN_TIDAK_AKTIF" };
    }
    if (!Array.isArray(daftar) || !daftar.every(idValid) || (aksi !== "batal" && !daftar.length)) {
      return { sukses: false, kode: "ANTREAN_BERUBAH" };
    }
    return ubahPesertaPermohonan(id, aksi, [...new Set(daftar)]);
  }, "ANTREAN_SUDAH_ADA");
}
