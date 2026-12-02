import { createClient } from "@supabase/supabase-js";

export function penyimpananFoto() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) throw Error("Penyimpanan foto belum dikonfigurasi.");
  return createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage.from("foto-profil");
}
