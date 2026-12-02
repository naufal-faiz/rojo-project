import type { User } from "@supabase/supabase-js";

export type IdentitasAkun = {
  nama: string;
  email: string;
  inisial: string;
  noHp: string;
  foto: string | null;
};

export function versiFoto(user: User) {
  const versi = user.user_metadata?.foto_profil;
  return typeof versi === "string" && /^[0-9a-f-]{36}$/.test(versi) ? versi : null;
}

export function identitasAkun(user: User): IdentitasAkun {
  const email = user.email ?? "";
  const calon =
    user.user_metadata?.nama ?? user.user_metadata?.full_name ?? user.user_metadata?.name;
  const nama =
    (typeof calon === "string" && calon.trim().slice(0, 60)) || email.split("@")[0] || "Akun";
  const inisial = nama
    .split(/\s+/)
    .slice(0, 2)
    .map((kata) => Array.from(kata)[0])
    .join("")
    .toUpperCase();
  const noHp = user.user_metadata?.no_hp;
  const versi = versiFoto(user);
  return {
    nama,
    email,
    inisial,
    noHp: typeof noHp === "string" ? noHp : "",
    foto: versi ? `/api/foto-profil?v=${versi}` : null,
  };
}
