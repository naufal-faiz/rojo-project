import { JENIS } from "./constants";
import type { Pendaftaran } from "./types";

/** Nama perusahaan tampil: "PT A - Banjar"; HQ tidak diberi label. */
export const label = (p: Pick<Pendaftaran, "perusahaan" | "depot">) =>
  p.perusahaan ? p.perusahaan + (p.depot ? ` - ${p.depot}` : "") : "-";

/** Bagian yang masih kurang pada satu pendaftaran. */
export const kurang = (p: Pendaftaran) => [
  ...(/^\d{16}$/.test(p.nik) ? [] : ["NIK"]),
  ...(p.nama && p.tempatLahir && p.tglLahir ? [] : ["data diri"]),
  ...JENIS.filter((j) => !p.dok[j.key]).map((j) => j.label),
];
