import { createClient } from "@/lib/supabase/server";
import { bolehMelakukan, type Aksi } from "./izin";
import { cache } from "react";

const pengguna = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

export async function sesiAksi(aksi: Parameters<typeof bolehMelakukan>[1]) {
  return Boolean(await penggunaAksi(aksi));
}

export async function penggunaAksi(aksi: Parameters<typeof bolehMelakukan>[1]) {
  const user = await pengguna();
  return bolehMelakukan(user, aksi) ? user : null;
}

export async function galatIzin(aksi: Aksi) {
  const user = await pengguna();
  if (!user) return "SESI_HABIS" as const;
  return bolehMelakukan(user, aksi) ? null : ("AKSES_DITOLAK" as const);
}
