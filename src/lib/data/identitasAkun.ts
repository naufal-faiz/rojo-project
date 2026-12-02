import type { User } from "@supabase/supabase-js";
import { biodataAkun } from "./biodataAkun";

export type IdentitasAkun = {
  nama: string;
  email: string;
  inisial: string;
  foto: string | null;
};

export function versiFoto(user: User) {
  const versi = user.user_metadata?.foto_profil;
  return typeof versi === "string" && /^[0-9a-f-]{36}$/.test(versi) ? versi : null;
}

export function identitasAkun(user: User): IdentitasAkun {
  const email = user.email ?? "";
  const { namaDepan, namaBelakang } = biodataAkun(user);
  const nama =
    [namaDepan, namaBelakang].filter(Boolean).join(" ").slice(0, 121) ||
    email.split("@")[0] ||
    "Akun";
  const inisial = nama
    .split(/\s+/)
    .slice(0, 2)
    .map((kata) => Array.from(kata)[0])
    .join("")
    .toUpperCase();
  const versi = versiFoto(user);
  return {
    nama,
    email,
    inisial,
    foto: versi ? `/api/foto-profil?v=${versi}` : null,
  };
}
