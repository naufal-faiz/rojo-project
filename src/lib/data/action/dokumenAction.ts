"use server";

import { revalidatePath } from "next/cache";
import { galatIzin } from "@/lib/data/sesiAksi";
import { idValid, jenisDrive } from "@/lib/data/dokumenInput";
import { putuskanUnggahan } from "@/lib/data/putuskanDokumen";
import type { DokTerunggah } from "@/lib/data/kelolaDokumen";
import { GalatDrive } from "@/lib/data/googleDrive";
import type { HasilData } from "@/lib/data/pesertaInput";
import type { JenisUnggahan } from "@/lib/data/dokumenInput";

export async function putuskanDokumenAction(
  pendaftaranId: string,
  jenis: JenisUnggahan,
  id: string,
  setuju: boolean,
): Promise<HasilData<DokTerunggah | null>> {
  const aksi = jenis === "SERTIFIKAT" ? "kelola_permohonan" : "kelola_pendaftaran";
  const akses = await galatIzin(aksi);
  if (akses) return { sukses: false, kode: akses };
  if (
    !idValid(pendaftaranId) ||
    !idValid(id) ||
    !Object.hasOwn(jenisDrive, jenis) ||
    typeof setuju !== "boolean"
  ) {
    return { sukses: false, kode: "DATA_BERUBAH" };
  }
  try {
    const hasil = await putuskanUnggahan(pendaftaranId, jenis, id, setuju);
    if (hasil.sukses)
      revalidatePath(jenis === "SERTIFIKAT" ? "/master/riwayat-kegiatan" : "/pendaftaran");
    return hasil;
  } catch (error) {
    return {
      sukses: false,
      kode: error instanceof GalatDrive ? error.kode : "DRIVE_TIDAK_TERSEDIA",
    };
  }
}
