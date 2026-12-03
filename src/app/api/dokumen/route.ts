import { revalidatePath } from "next/cache";
import { galatIzin } from "@/lib/data/sesiAksi";
import { cekFileDokumen, cocokIsiDokumen, idValid, jenisDrive } from "@/lib/data/dokumenInput";
import { bacaFormDokumen } from "@/lib/data/bacaFormDokumen";
import { simpanUnggahan } from "@/lib/data/kelolaDokumen";
import { GalatDrive } from "@/lib/data/googleDrive";
import type { JenisUnggahan } from "@/lib/data/dokumenInput";

const tolak = (kode: string, status: number) => Response.json({ sukses: false, kode }, { status });

export async function POST(request: Request) {
  const akses = await galatIzin("kelola_pendaftaran");
  if (akses) return tolak(akses, akses === "SESI_HABIS" ? 401 : 403);
  try {
    const form = await bacaFormDokumen(request);
    if (!form) return tolak("FILE_TERLALU_BESAR", 413);
    const id = form.get("id");
    const pendaftaranId = form.get("pendaftaranId");
    const jenis = form.get("jenis");
    if (jenis === "SERTIFIKAT") {
      const aksesSertifikat = await galatIzin("kelola_permohonan");
      if (aksesSertifikat) return tolak(aksesSertifikat, 403);
    }
    const file = form.get("file");
    if (
      !idValid(id) ||
      !idValid(pendaftaranId) ||
      typeof jenis !== "string" ||
      !Object.hasOwn(jenisDrive, jenis)
    ) {
      return tolak("DATA_BERUBAH", 400);
    }
    if (!(file instanceof File)) return tolak("FORMAT_FILE_DITOLAK", 400);
    const tidakValid = cekFileDokumen(file);
    if (tidakValid) return tolak(tidakValid, tidakValid === "FILE_TERLALU_BESAR" ? 413 : 415);
    const bytes = await file.arrayBuffer();
    if (!cocokIsiDokumen(file.type, new Uint8Array(bytes)))
      return tolak("FORMAT_FILE_DITOLAK", 415);
    const hasil = await simpanUnggahan({
      id,
      pendaftaranId,
      jenis: jenis as JenisUnggahan,
      file,
      bytes,
      signal: request.signal,
    });
    if (hasil.sukses)
      revalidatePath(jenis === "SERTIFIKAT" ? "/master/riwayat-kegiatan" : "/pendaftaran");
    return Response.json(hasil, { status: hasil.sukses ? 200 : 409 });
  } catch (error) {
    if (request.signal.aborted) return tolak("UNGGAH_DIBATALKAN", 400);
    if (error instanceof GalatDrive) return tolak(error.kode, 502);
    return tolak("UNGGAH_TERPUTUS", 502);
  }
}
