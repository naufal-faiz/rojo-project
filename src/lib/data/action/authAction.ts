"use server";

import { createClient } from "@/lib/supabase/server";
import type { KodeGalat } from "@/lib/data/galat";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function signInAction(_: KodeGalat | null, formData: FormData): Promise<KodeGalat> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    return "KREDENSIAL_WAJIB";
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    if (error.code === "invalid_credentials") return "KREDENSIAL_SALAH";
    if (error.code === "email_not_confirmed") return "EMAIL_BELUM_DIKONFIRMASI";
    if (error.status === 429) return "TERLALU_BANYAK_PERCOBAAN";
    return "LOGIN_TIDAK_TERSEDIA";
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/auth/signin");
}
