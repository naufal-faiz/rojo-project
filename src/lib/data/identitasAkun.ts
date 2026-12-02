import type { User } from "@supabase/supabase-js";

export type IdentitasAkun = { nama: string; email: string; inisial: string };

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
  return { nama, email, inisial };
}
