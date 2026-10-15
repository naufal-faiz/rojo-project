import type { Permohonan } from "../types";

export const permohonanSeed: Permohonan[] = [
  {
    id: "p0",
    no: "",
    training: "Damkar",
    kelas: "Damkar C",
    jenis: "PUBLIK",
    tipe: "OFFLINE",
    lokasi: "Cikarang",
    penyelenggara: "WINA_KARYA_MULIA",
    sertifikasi: "KEMNAKER",
    sesi: ["2026-09-01", "2026-09-02"],
    status: "AKTIF",
    catatan: "",
  },
  {
    id: "p1",
    no: "",
    training: "Forklift",
    kelas: "Operator Kelas 1",
    jenis: "PUBLIK",
    tipe: "OFFLINE",
    lokasi: "Bekasi",
    penyelenggara: "WINA_KARYA_MULIA",
    sertifikasi: "KEMNAKER",
    sesi: ["2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"],
    status: "AKTIF",
    catatan: "",
  },
];
