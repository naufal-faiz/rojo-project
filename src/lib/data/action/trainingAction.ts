"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { bolehMelakukan } from "@/lib/data/izin";
import { ubahStatusHapus } from "@/lib/data/statusHapus";
import { simpanPelatihan } from "@/lib/data/simpanPelatihan";
import type { DraftKelas, HasilPelatihan } from "@/lib/data/pelatihanTypes";

async function jalankan(operasi: () => Promise<HasilPelatihan>): Promise<HasilPelatihan> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!bolehMelakukan(user, "kelola_pelatihan")) return { sukses: false, kode: "SESI_HABIS" };
  try {
    const hasil = await operasi();
    if (hasil.sukses) revalidatePath("/master/training");
    return hasil;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2034") {
      return { sukses: false, kode: "DATA_BERUBAH" };
    }
    return { sukses: false, kode: "PELATIHAN_GAGAL_DISIMPAN" };
  }
}

export async function simpanPelatihanAction(
  id: string | null,
  versi: string | null,
  nama: string,
  kelas: DraftKelas[],
) {
  return jalankan(async () => {
    if (typeof nama !== "string" || !nama.trim()) {
      return { sukses: false, kode: "NAMA_PELATIHAN_WAJIB" };
    }
    if (!Array.isArray(kelas) || kelas.some((k) => typeof k?.nama !== "string" || !k.nama.trim())) {
      return { sukses: false, kode: "NAMA_KELAS_TIDAK_VALID" };
    }
    const namaKelas = kelas.map((k) => k.nama.trim().toLowerCase());
    const ids = kelas.flatMap((k) => (k.id ? [k.id] : []));
    if (new Set(namaKelas).size !== kelas.length || new Set(ids).size !== ids.length) {
      return { sukses: false, kode: "NAMA_KELAS_TIDAK_VALID" };
    }
    return simpanPelatihan(
      id,
      versi,
      nama.trim(),
      kelas.map((k) => ({ ...k, nama: k.nama.trim() })),
    );
  });
}

export async function ubahPelatihanAction(id: string, hapus: boolean, waktuHapus?: string) {
  return jalankan(async () => {
    if (!hapus && !waktuHapus) return { sukses: false, kode: "DATA_BERUBAH" };
    let waktu: string | undefined;
    const hasil = await ubahStatusHapus({
      mode: hapus ? "hapus" : "pulihkan",
      bolehUbah: async (tx) =>
        !hapus ||
        !(await tx.kelas.findFirst({
          where: { trainingId: id, deletedAt: null },
          select: { id: true },
        })),
      ubah: (tx, deletedAt) => {
        waktu = deletedAt?.toISOString();
        return tx.training.updateMany({
          where: { id, deletedAt: hapus ? null : new Date(waktuHapus!) },
          data: { deletedAt },
        });
      },
    });
    if (!hasil.sukses && hasil.kode === "TURUNAN_AKTIF")
      return { sukses: false, kode: "KELAS_AKTIF" };
    return hasil.sukses ? { sukses: true, waktuHapus: waktu } : hasil;
  });
}

export async function pulihkanKelasAction(trainingId: string, ids: string[], waktuHapus: string) {
  return jalankan(() =>
    ubahStatusHapus({
      mode: "pulihkan",
      bolehUbah: async (tx) =>
        Boolean(
          await tx.training.findFirst({
            where: { id: trainingId, deletedAt: null },
            select: { id: true },
          }),
        ),
      ubah: async (tx) => {
        const filter = { id: { in: ids }, trainingId, deletedAt: new Date(waktuHapus) };
        const kelas = await tx.kelas.findMany({ where: filter, select: { nama: true } });
        if (!ids.length || kelas.length !== ids.length) return { count: 0 };
        const aktif = await tx.kelas.findMany({
          where: { trainingId, deletedAt: null },
          select: { nama: true },
        });
        const namaAktif = new Set(aktif.map((k) => k.nama.trim().toLowerCase()));
        if (kelas.some((k) => namaAktif.has(k.nama.trim().toLowerCase()))) return { count: 0 };
        await tx.kelas.updateMany({ where: filter, data: { deletedAt: null } });
        await tx.training.update({ where: { id: trainingId }, data: { updatedAt: new Date() } });
        return { count: 1 };
      },
    }),
  );
}
