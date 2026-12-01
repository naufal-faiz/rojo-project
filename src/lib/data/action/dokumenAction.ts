"use server";

import { revalidatePath } from "next/cache";
import { sesiAksi } from "@/lib/data/sesiAksi";
import { idValid, jenisDrive } from "@/lib/data/dokumenInput";
import { putuskanUnggahan } from "@/lib/data/putuskanDokumen";
import type { DokTerunggah } from "@/lib/data/kelolaDokumen";
import { GalatDrive } from "@/lib/data/googleDrive";
import type { HasilData } from "@/lib/data/pesertaInput";
import type { Jenis } from "@/lib/mock/types";

export async function putuskanDokumenAction(
  pendaftaranId: string,
  jenis: Jenis,
  id: string,
  setuju: boolean,
): Promise<HasilData<DokTerunggah | null>> {
  if (!(await sesiAksi("kelola_pendaftaran"))) return { sukses: false, kode: "SESI_HABIS" };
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
    if (hasil.sukses) revalidatePath("/pendaftaran");
    return hasil;
  } catch (error) {
    return {
      sukses: false,
      kode: error instanceof GalatDrive ? error.kode : "DRIVE_TIDAK_TERSEDIA",
    };
  }
}
