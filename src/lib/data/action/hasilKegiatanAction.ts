"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { StatusHasil } from "@/lib/generated/prisma/enums";
import { galatIzin } from "@/lib/data/sesiAksi";
import { idValid } from "@/lib/data/dokumenInput";
import { permohonanSelesai } from "@/lib/data/filterJadwal";
import { kolomHasil, type KolomHasil, type PerubahanHasil } from "@/lib/data/hasilKegiatanTypes";
import type { HasilData } from "@/lib/data/pesertaInput";
import type { Prisma } from "@/lib/generated/prisma/client";

function nilaiKolom(kolom: KolomHasil, isi: unknown) {
  if (typeof isi !== "string") return undefined;
  if (isi === "") return null;
  if (kolom === "hasil") return Object.hasOwn(StatusHasil, isi) ? isi : undefined;
  if (kolom !== "masaBerlaku" && kolom !== "tanggalTerimaSertifikat") return isi;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isi)) return undefined;
  const tanggal = new Date(isi);
  return Number.isFinite(+tanggal) && tanggal.toISOString().slice(0, 10) === isi
    ? tanggal
    : undefined;
}

export async function hasilKegiatanAction(
  pelaksanaanId: string,
  perubahan: PerubahanHasil[],
): Promise<HasilData> {
  const akses = await galatIzin("kelola_permohonan");
  if (akses) return { sukses: false, kode: akses };
  if (!idValid(pelaksanaanId) || !Array.isArray(perubahan)) {
    return { sukses: false, kode: "HASIL_TIDAK_VALID" };
  }

  const rows: {
    id: string;
    sebelum: Prisma.PesertaPelaksanaanWhereInput;
    data: Prisma.PesertaPelaksanaanUpdateManyMutationInput;
  }[] = [];
  const ids = new Set<string>();
  for (const row of perubahan) {
    if (!row || !idValid(row.id) || ids.has(row.id) || !row.edit || typeof row.edit !== "object") {
      return { sukses: false, kode: "HASIL_TIDAK_VALID" };
    }
    ids.add(row.id);
    const sebelum: Prisma.PesertaPelaksanaanWhereInput = {};
    const data: Prisma.PesertaPelaksanaanUpdateManyMutationInput = {};
    for (const key of Object.keys(row.edit)) {
      const kolom = kolomHasil.find((nama) => nama === key);
      const perubahan = kolom && row.edit[kolom];
      if (!kolom || !perubahan || typeof perubahan.nilai !== "string") {
        return { sukses: false, kode: "HASIL_TIDAK_VALID" };
      }
      const nilai = nilaiKolom(kolom, perubahan.nilai.trim());
      const lama = nilaiKolom(kolom, perubahan.sebelum);
      if (nilai === undefined || lama === undefined) {
        return { sukses: false, kode: "HASIL_TIDAK_VALID" };
      }
      if (nilai === lama || (nilai instanceof Date && lama instanceof Date && +nilai === +lama)) {
        continue;
      }
      Object.assign(sebelum, { [kolom]: lama });
      Object.assign(data, { [kolom]: nilai });
    }
    if (Object.keys(data).length) rows.push({ id: row.id, sebelum, data });
  }
  if (!rows.length) return { sukses: true, data: undefined };

  const konflik = new Error("DATA_BERUBAH");
  const selesai = permohonanSelesai();
  try {
    await prisma.$transaction(
      async (tx) => {
        for (const { id, data, sebelum } of rows.sort((a, b) => a.id.localeCompare(b.id))) {
          const simpan = await tx.pesertaPelaksanaan.updateMany({
            where: {
              ...sebelum,
              id,
              pelaksanaanId,
              deletedAt: null,
              peserta: { deletedAt: null },
              statusPendaftaran: "DIPAKAI",
              pelaksanaan: Object.hasOwn(data, "noSkp")
                ? { ...selesai, jenisSertifikasi: "KEMNAKER" }
                : selesai,
            },
            data,
          });
          if (!simpan.count) throw konflik;
        }
      },
      { timeout: 25000 },
    );
    revalidatePath("/master/riwayat-kegiatan");
    revalidatePath("/master/peserta");
    return { sukses: true, data: undefined };
  } catch (error) {
    return { sukses: false, kode: error === konflik ? "DATA_BERUBAH" : "HASIL_GAGAL_DISIMPAN" };
  }
}
