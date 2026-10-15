import type { Pendaftaran, Status } from "@/lib/mock/store";

/** Label dan warna badge untuk setiap status pendaftaran. */
export const statusUi: Record<Status, { c: "warning" | "success" | "error" | "info"; t: string }> =
  {
    DRAFT: { c: "warning", t: "Belum lengkap" },
    SIAP: { c: "success", t: "Siap" },
    DIKEMBALIKAN: { c: "error", t: "Dikembalikan" },
    DIPAKAI: { c: "info", t: "Dipakai" },
  };

/** Nilai awal form pendaftaran baru. */
export const kosong: Pendaftaran = {
  id: "",
  nik: "",
  nama: "",
  tempatLahir: "",
  tglLahir: "",
  hp: "",
  alamat: "",
  perusahaan: "",
  depot: "",
  alamatUsaha: null,
  dok: {},
  status: "DRAFT",
  catatan: "",
};
