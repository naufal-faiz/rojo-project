"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { StatusHasil } from "@/lib/generated/prisma/enums";
import { sesiAksi } from "@/lib/data/sesiAksi";
import { idValid } from "@/lib/data/dokumenInput";
import { permohonanSelesai } from "@/lib/data/filterJadwal";
import type { HasilData } from "@/lib/data/pesertaInput";

function tanggal(nilai: FormDataEntryValue | null) {
  if (nilai === "" || nilai === null) return null;
  if (typeof nilai !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(nilai)) return undefined;
  const d = new Date(nilai);
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === nilai ? d : undefined;
}

export async function hasilKegiatanAction(id: string, form: FormData): Promise<HasilData> {
  if (!(await sesiAksi("kelola_permohonan"))) return { sukses: false, kode: "SESI_HABIS" };
  if (!idValid(id) || !(form instanceof FormData)) return { sukses: false, kode: "DATA_BERUBAH" };
  const hasil = form.get("hasil");
  const masaBerlaku = tanggal(form.get("masaBerlaku"));
  const tanggalTerimaSertifikat = tanggal(form.get("tanggalTerimaSertifikat"));
  if (
    typeof hasil !== "string" ||
    (hasil !== "" && !Object.hasOwn(StatusHasil, hasil)) ||
    masaBerlaku === undefined ||
    tanggalTerimaSertifikat === undefined
  ) {
    return { sukses: false, kode: "HASIL_TIDAK_VALID" };
  }
  const teks = (nama: string) => {
    const nilai = form.get(nama);
    return typeof nilai === "string" ? nilai.trim() || null : null;
  };
  try {
    const noSkp = teks("noSkp");
    const selesai = permohonanSelesai();
    const simpan = await prisma.pesertaPelaksanaan.updateMany({
      where: {
        id,
        deletedAt: null,
        peserta: { deletedAt: null },
        statusPendaftaran: "DIPAKAI",
        pelaksanaan: noSkp ? { ...selesai, jenisSertifikasi: "KEMNAKER" } : selesai,
      },
      data: {
        hasil: hasil ? StatusHasil[hasil as keyof typeof StatusHasil] : null,
        masaBerlaku,
        tanggalTerimaSertifikat,
        noRegistrasi: teks("noRegistrasi"),
        noSertifikat: teks("noSertifikat"),
        noSkp,
      },
    });
    if (!simpan.count) return { sukses: false, kode: "DATA_BERUBAH" };
    revalidatePath("/master/riwayat-kegiatan");
    revalidatePath("/master/peserta");
    return { sukses: true, data: undefined };
  } catch {
    return { sukses: false, kode: "HASIL_GAGAL_DISIMPAN" };
  }
}
