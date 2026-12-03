import type { User } from "@supabase/supabase-js";

export type Aksi =
  | "akses_dashboard"
  | "kelola_pelatihan"
  | "kelola_peserta"
  | "kelola_pendaftaran"
  | "kirim_pendaftaran"
  | "kelola_antrean"
  | "kelola_permohonan"
  | "kelola_unduhan";

export type Role = "marketing" | "administrator";

const aksiMarketing: readonly Aksi[] = [
  "akses_dashboard",
  "kelola_pendaftaran",
  "kirim_pendaftaran",
];

export function roleAplikasi(user: User | null) {
  const role = user?.app_metadata?.rojo_role;
  return role === "marketing" || role === "administrator" ? role : null;
}

export function bolehMelakukan(user: User | null, aksi: Aksi) {
  return izinRole(roleAplikasi(user), aksi);
}

export function izinRole(role: Role | null, aksi: Aksi) {
  if (role === "administrator") return aksi !== "kirim_pendaftaran";
  return role === "marketing" && aksiMarketing.includes(aksi);
}
