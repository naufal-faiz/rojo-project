import type { KelasItem, Training } from "../types";

export const trainingSeed: Training[] = [
  { id: "t1", nama: "Forklift" },
  { id: "t2", nama: "Damkar" },
  { id: "t3", nama: "P3K" },
];

export const kelasSeed: KelasItem[] = [
  { id: "k1", trainingId: "t1", nama: "Operator Kelas 1" },
  { id: "k2", trainingId: "t1", nama: "Operator Kelas 2" },
  { id: "k3", trainingId: "t2", nama: "Damkar C" },
  { id: "k4", trainingId: "t2", nama: "Damkar D" },
  { id: "k5", trainingId: "t3", nama: "Pertolongan Pertama" },
];
