"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function konfirmasiEmail(form: FormData) {
  const token = form.get("token");
  const tipe = form.get("tipe");
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{16,256}$/.test(token) || tipe !== "email") {
    redirect("/auth/konfirmasi?status=gagal");
  }
  const supabase = await createClient();
  const { error, data } = await supabase.auth.verifyOtp({ token_hash: token, type: tipe });
  if (error || !data.session) redirect("/auth/konfirmasi?status=gagal");
  redirect("/akun");
}
