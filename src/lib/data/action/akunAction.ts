"use server";

import { revalidatePath } from "next/cache";
import { penggunaAksi } from "@/lib/data/sesiAksi";
import { createClient } from "@/lib/supabase/server";
import type { HasilData } from "@/lib/data/pesertaInput";

export async function simpanProfil(form: FormData): Promise<HasilData> {
  if (!(await penggunaAksi("akses_dashboard"))) return { sukses: false, kode: "SESI_HABIS" };
  const nama = form.get("nama");
  const noHp = form.get("noHp");
  if (typeof nama !== "string" || !nama.trim() || nama.trim().length > 60) {
    return { sukses: false, kode: "NAMA_PROFIL_TIDAK_VALID" };
  }
  if (typeof noHp !== "string" || (noHp.trim() && !/^\+?\d{8,15}$/.test(noHp.trim()))) {
    return { sukses: false, kode: "NO_HP_PROFIL_TIDAK_VALID" };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    data: { nama: nama.trim(), no_hp: noHp.trim() || null },
  });
  if (error) return { sukses: false, kode: "PROFIL_GAGAL_DISIMPAN" };
  revalidatePath("/", "layout");
  return { sukses: true, data: undefined };
}

export async function ubahKataSandi(form: FormData): Promise<HasilData> {
  if (!(await penggunaAksi("akses_dashboard"))) return { sukses: false, kode: "SESI_HABIS" };
  const lama = form.get("lama");
  const baru = form.get("baru");
  if (typeof lama !== "string" || !lama || typeof baru !== "string" || baru !== form.get("ulang")) {
    return { sukses: false, kode: "KATA_SANDI_TIDAK_COCOK" };
  }
  if (baru.length < 8) return { sukses: false, kode: "KATA_SANDI_LEMAH" };
  if (baru === lama) return { sukses: false, kode: "KATA_SANDI_SAMA" };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: baru, current_password: lama });
  if (error) {
    if (error.code === "invalid_credentials" || error.code === "incorrect_password") {
      return { sukses: false, kode: "KATA_SANDI_LAMA_SALAH" };
    }
    if (error.code === "weak_password") return { sukses: false, kode: "KATA_SANDI_LEMAH" };
    if (error.code === "reauthentication_needed")
      return { sukses: false, kode: "MASUK_ULANG_AKUN" };
    if (error.status === 429) return { sukses: false, kode: "TERLALU_BANYAK_PERCOBAAN" };
    return { sukses: false, kode: "KATA_SANDI_GAGAL_DISIMPAN" };
  }
  return { sukses: true, data: undefined };
}
