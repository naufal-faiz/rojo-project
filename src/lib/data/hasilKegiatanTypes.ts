export const kolomHasil = [
  "hasil",
  "noRegistrasi",
  "noSertifikat",
  "masaBerlaku",
  "tanggalTerimaSertifikat",
  "noSkp",
] as const;

export type KolomHasil = (typeof kolomHasil)[number];
export type EditHasil = Partial<Record<KolomHasil, { sebelum: string; nilai: string }>>;
export type PerubahanHasil = { id: string; edit: EditHasil };
