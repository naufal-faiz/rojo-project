"use server";

import { galatIzin } from "@/lib/data/sesiAksi";
import { idValid } from "@/lib/data/dokumenInput";
import { GalatDrive } from "@/lib/data/googleDrive";
import {
  cekSinkronDrive,
  pulihkanNamaDrive,
  type StatusSinkronDrive,
} from "@/lib/data/sinkronDrive";
import type { HasilData } from "@/lib/data/pesertaInput";

export async function cekDriveAction(pesertaId: string): Promise<HasilData<StatusSinkronDrive>> {
  const akses = await galatIzin("akses_dashboard");
  if (akses) return { sukses: false, kode: akses };
  if (!idValid(pesertaId)) return { sukses: false, kode: "DATA_BERUBAH" };
  try {
    return { sukses: true, data: await cekSinkronDrive(pesertaId) };
  } catch (error) {
    return {
      sukses: false,
      kode: error instanceof GalatDrive ? error.kode : "DRIVE_TIDAK_TERSEDIA",
    };
  }
}

export async function pulihkanNamaDriveAction(pesertaId: string, id: string): Promise<HasilData> {
  const akses = await galatIzin("kelola_peserta");
  if (akses) return { sukses: false, kode: akses };
  if (!idValid(pesertaId) || !idValid(id)) return { sukses: false, kode: "DATA_BERUBAH" };
  try {
    return (await pulihkanNamaDrive(pesertaId, id))
      ? { sukses: true, data: undefined }
      : { sukses: false, kode: "DATA_BERUBAH" };
  } catch (error) {
    return {
      sukses: false,
      kode: error instanceof GalatDrive ? error.kode : "DRIVE_TIDAK_TERSEDIA",
    };
  }
}
