import type { User } from "@supabase/supabase-js";

type Aksi = "akses_dashboard" | "kelola_pelatihan" | "kelola_peserta" | "kelola_pendaftaran";

const aksiAdmin: readonly Aksi[] = [
  "akses_dashboard",
  "kelola_pelatihan",
  "kelola_peserta",
  "kelola_pendaftaran",
];

export function bolehMelakukan(user: User | null, aksi: Aksi) {
  return Boolean(user) && aksiAdmin.includes(aksi);
}
