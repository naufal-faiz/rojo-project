/** Jenis dokumen yang diunggah lewat pendaftaran. */
export type Jenis = "KTP" | "IJAZAH" | "PAS_FOTO" | "SURAT_KERJA" | "PAKTA";

/** Satu berkas demo. */
export type Dok = { nama: string; url: string; mime: string };

/** Status pendaftaran: DRAFT -> SIAP -> (DIKEMBALIKAN -> SIAP) -> DIPAKAI. */
export type Status = "DRAFT" | "SIAP" | "DIKEMBALIKAN" | "DIPAKAI";

/** Hasil peserta setelah pelatihan. */
export type Hasil =
  "LULUS" | "GAGAL" | "REMEDIAL" | "IKUT_BATCH_SELANJUTNYA" | "TAKEOUT" | "CANCEL";

export type Pendaftaran = {
  id: string;
  nik: string;
  nama: string;
  tempatLahir: string;
  tglLahir: string;
  hp: string;
  alamat: string;
  perusahaan: string;
  depot: string;
  alamatUsaha: string | null;
  dok: Partial<Record<Jenis, Dok>>;
  status: Status;
  catatan: string;
  permohonanId?: string;
  hasil?: Hasil;
  sertifikat?: Dok;
  noSertifikat?: string;
  masaBerlaku?: string;
  masterOnly?: boolean;
};

export type Permohonan = {
  id: string;
  no: string;
  training: string;
  kelas: string;
  jenis: string;
  tipe: string;
  lokasi: string;
  penyelenggara: string;
  sertifikasi: string;
  sesi: string[];
  status: "AKTIF" | "DITUNDA" | "DIBATALKAN";
  catatan: string;
};

export type Training = { id: string; nama: string };

export type KelasItem = { id: string; trainingId: string; nama: string };
