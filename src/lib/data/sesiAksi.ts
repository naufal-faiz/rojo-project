import { createClient } from "@/lib/supabase/server";
import { bolehMelakukan } from "./izin";

export async function sesiAksi(aksi: Parameters<typeof bolehMelakukan>[1]) {
  return Boolean(await penggunaAksi(aksi));
}

export async function penggunaAksi(aksi: Parameters<typeof bolehMelakukan>[1]) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return bolehMelakukan(user, aksi) ? user : null;
}
