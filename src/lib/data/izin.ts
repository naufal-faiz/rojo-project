import type { User } from "@supabase/supabase-js";

type Aksi =
  | "akses_dashboard"
  | "kelola_pelatihan"
  | "kelola_peserta"
  | "kelola_pendaftaran"
  | "kelola_antrean"
  | "kelola_permohonan"
  | "kelola_unduhan";

const aksiAdmin: readonly Aksi[] = [
  "akses_dashboard",
  "kelola_pelatihan",
  "kelola_peserta",
  "kelola_pendaftaran",
  "kelola_antrean",
  "kelola_permohonan",
  "kelola_unduhan",
];

export function bolehMelakukan(user: User | null, aksi: Aksi) {
  return Boolean(user) && aksiAdmin.includes(aksi);
}
