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
  const hasil = await otorisasiAksi(aksi);
  return hasil.kode;
}

export async function otorisasiAksi(aksi: Aksi) {
  const user = await pengguna();
  if (!user) return { user: null, kode: "SESI_HABIS" } as const;
  if (!bolehMelakukan(user, aksi)) return { user: null, kode: "AKSES_DITOLAK" } as const;
  return { user, kode: null } as const;
}
