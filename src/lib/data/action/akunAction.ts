"use server";

import { revalidatePath } from "next/cache";
import { penggunaAksi } from "@/lib/data/sesiAksi";
import { createClient } from "@/lib/supabase/server";
import type { HasilData } from "@/lib/data/pesertaInput";
import { bacaBiodataForm } from "@/lib/data/biodataAkun";

export async function simpanProfil(form: FormData): Promise<HasilData> {
  if (!(await penggunaAksi("akses_dashboard"))) return { sukses: false, kode: "SESI_HABIS" };
  const biodata = bacaBiodataForm(form);
  if (typeof biodata === "string") return { sukses: false, kode: biodata };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    data: biodata,
  });
  if (error) return { sukses: false, kode: "PROFIL_GAGAL_DISIMPAN" };
  revalidatePath("/", "layout");
  return { sukses: true, data: undefined };
}

export async function ubahEmail(form: FormData): Promise<HasilData> {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) return { sukses: false, kode: "SESI_HABIS" };
  if (process.env.AUTH_EMAIL_CHANGE_ENABLED !== "true") {
    return { sukses: false, kode: "EMAIL_AKUN_BELUM_AKTIF" };
  }
  const isi = form.get("email");
  const email = typeof isi === "string" ? isi.trim() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { sukses: false, kode: "EMAIL_AKUN_TIDAK_VALID" };
  }
  if (email.toLowerCase() === user.email?.toLowerCase()) {
    return { sukses: false, kode: "EMAIL_AKUN_SAMA" };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ email });
  if (error?.status === 429) return { sukses: false, kode: "TERLALU_BANYAK_PERCOBAAN" };
  if (error) return { sukses: false, kode: "EMAIL_AKUN_GAGAL" };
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
