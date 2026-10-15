import type { Hasil, Jenis } from "./types";

/** Daftar jenis dokumen pendaftaran beserta label tampilannya. */
export const JENIS: { key: Jenis; label: string }[] = [
  { key: "KTP", label: "KTP" },
  { key: "IJAZAH", label: "Ijazah" },
  { key: "PAS_FOTO", label: "Pas foto" },
  { key: "SURAT_KERJA", label: "Surat kerja" },
  { key: "PAKTA", label: "Pakta integritas" },
];

/** Daftar hasil peserta setelah pelatihan. */
export const HASIL: { value: Hasil; label: string }[] = [
  { value: "LULUS", label: "Lulus" },
  { value: "GAGAL", label: "Gagal" },
  { value: "REMEDIAL", label: "Remedial" },
  { value: "IKUT_BATCH_SELANJUTNYA", label: "Batch berikutnya" },
  { value: "TAKEOUT", label: "Takeout" },
  { value: "CANCEL", label: "Cancel" },
];

/** Jumlah baris per halaman pada tabel. */
export const PAGE_LIMIT = 12;

/** Nama bulan untuk format tanggal sesi. */
export const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
