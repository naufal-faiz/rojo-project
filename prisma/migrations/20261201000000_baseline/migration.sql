-- Baseline usulan untuk database development kosong.

BEGIN;

CREATE TYPE "public"."TipeCabang" AS ENUM ('HQ', 'CABANG', 'DEPOT');

CREATE TYPE "public"."TipePelaksanaan" AS ENUM ('ONLINE', 'OFFLINE', 'BLENDED');

CREATE TYPE "public"."JenisKegiatan" AS ENUM ('PUBLIK', 'INHOUSE');

CREATE TYPE "public"."JenisSertifikasi" AS ENUM ('KEMNAKER', 'BNSP', 'INTERNAL');

CREATE TYPE "public"."Penyelenggara" AS ENUM ('WINA_KARYA_MULIA', 'DELTA_INDONESIA', 'LIMA_PRIMA_SOLUSINDO', 'ARTA_KARYA_AREFAA', 'LIK', 'ITC');

CREATE TYPE "public"."JenisKelamin" AS ENUM ('L', 'P');

CREATE TYPE "public"."StatusPelaksanaan" AS ENUM ('AKTIF', 'DITUNDA', 'DIBATALKAN');

CREATE TYPE "public"."StatusPendaftaran" AS ENUM ('DRAFT', 'SIAP', 'DIKEMBALIKAN', 'DIPAKAI');

CREATE TYPE "public"."StatusHasil" AS ENUM ('LULUS', 'GAGAL', 'REMEDIAL', 'IKUT_BATCH_SELANJUTNYA', 'TAKEOUT', 'CANCEL');

CREATE TYPE "public"."JenisDokumen" AS ENUM ('KTP', 'IJAZAH', 'PAS_FOTO', 'SURAT_KERJA', 'PAKTA_INTEGRITAS', 'SERTIFIKAT');

CREATE TYPE "public"."StatusDokumen" AS ENUM ('AKTIF', 'PENDING', 'ARSIP');

CREATE TYPE "public"."TipeTugasUnduh" AS ENUM ('PESERTA', 'PERMOHONAN');

CREATE TYPE "public"."StatusTugasUnduh" AS ENUM ('ANTRE', 'BERJALAN', 'SELESAI', 'GAGAL', 'DIBATALKAN');

CREATE TABLE "public"."training" (
    "id" UUID NOT NULL,
    "nama" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "training_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."kelas" (
    "id" UUID NOT NULL,
    "training_id" UUID NOT NULL,
    "nama" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "kelas_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."perusahaan" (
    "id" UUID NOT NULL,
    "nama" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "perusahaan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."cabang" (
    "id" UUID NOT NULL,
    "perusahaan_id" UUID NOT NULL,
    "nama" TEXT NOT NULL,
    "tipe" "public"."TipeCabang" NOT NULL,
    "alamat" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "cabang_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."peserta" (
    "id" UUID NOT NULL,
    "nik" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "tempat_lahir" TEXT NOT NULL,
    "tanggal_lahir" DATE NOT NULL,
    "jenis_kelamin" "public"."JenisKelamin" NOT NULL,
    "alamat" TEXT,
    "no_hp" TEXT,
    "email" TEXT,
    "pendidikan" TEXT,
    "jabatan" TEXT,
    "cabang_id" UUID,
    "drive_folder_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "peserta_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."dokumen" (
    "id" UUID NOT NULL,
    "jenis" "public"."JenisDokumen" NOT NULL,
    "peserta_id" UUID,
    "pendaftaran_id" UUID,
    "drive_file_id" TEXT NOT NULL,
    "checksum_md5" TEXT NOT NULL,
    "status" "public"."StatusDokumen" NOT NULL DEFAULT 'AKTIF',
    "archived_at" TIMESTAMP(3),
    "nama_file" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "ukuran" INTEGER NOT NULL,
    "pending" BOOLEAN NOT NULL DEFAULT false,
    "menggantikan_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "dokumen_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."pelaksanaan" (
    "id" UUID NOT NULL,
    "no_permohonan" TEXT,
    "kelas_id" UUID NOT NULL,
    "jenis_kegiatan" "public"."JenisKegiatan" NOT NULL,
    "tipe_pelaksanaan" "public"."TipePelaksanaan" NOT NULL,
    "lokasi" TEXT,
    "penyelenggara" "public"."Penyelenggara" NOT NULL DEFAULT 'WINA_KARYA_MULIA',
    "jenis_sertifikasi" "public"."JenisSertifikasi" NOT NULL,
    "status" "public"."StatusPelaksanaan" NOT NULL DEFAULT 'AKTIF',
    "catatan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "pelaksanaan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."sesi_pelaksanaan" (
    "id" UUID NOT NULL,
    "pelaksanaan_id" UUID NOT NULL,
    "tanggal" DATE NOT NULL,
    CONSTRAINT "sesi_pelaksanaan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."peserta_pelaksanaan" (
    "id" UUID NOT NULL,
    "peserta_id" UUID NOT NULL,
    "pelaksanaan_id" UUID,
    "cabang_id" UUID,
    "status_pendaftaran" "public"."StatusPendaftaran" NOT NULL DEFAULT 'DRAFT',
    "catatan_kembali" TEXT,
    "hasil" "public"."StatusHasil",
    "no_registrasi" TEXT,
    "no_sertifikat" TEXT,
    "masa_berlaku" DATE,
    "no_skp" TEXT,
    "tanggal_terima_sertifikat" DATE,
    "catatan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "peserta_pelaksanaan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."tugas_unduh" (
    "id" UUID NOT NULL,
    "tipe" "public"."TipeTugasUnduh" NOT NULL,
    "target_id" UUID NOT NULL,
    "status" "public"."StatusTugasUnduh" NOT NULL DEFAULT 'ANTRE',
    "total_file" INTEGER NOT NULL DEFAULT 0,
    "file_selesai" INTEGER NOT NULL DEFAULT 0,
    "total_byte" BIGINT NOT NULL DEFAULT 0,
    "byte_selesai" BIGINT NOT NULL DEFAULT 0,
    "tahap" TEXT,
    "pesan_galat" TEXT,
    "path_hasil" TEXT,
    "kedaluwarsa_at" TIMESTAMP(3),
    "dibuat_oleh" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "tugas_unduh_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "kelas_training_id_idx" ON "public"."kelas"("training_id");

CREATE INDEX "cabang_perusahaan_id_idx" ON "public"."cabang"("perusahaan_id");

CREATE UNIQUE INDEX "peserta_nik_key" ON "public"."peserta"("nik");

CREATE INDEX "peserta_cabang_id_idx" ON "public"."peserta"("cabang_id");

CREATE INDEX "dokumen_peserta_id_idx" ON "public"."dokumen"("peserta_id");

CREATE INDEX "dokumen_pendaftaran_id_idx" ON "public"."dokumen"("pendaftaran_id");

CREATE UNIQUE INDEX "pelaksanaan_no_permohonan_key" ON "public"."pelaksanaan"("no_permohonan");

CREATE INDEX "pelaksanaan_kelas_id_idx" ON "public"."pelaksanaan"("kelas_id");

CREATE INDEX "sesi_pelaksanaan_pelaksanaan_id_idx" ON "public"."sesi_pelaksanaan"("pelaksanaan_id");

CREATE UNIQUE INDEX "peserta_pelaksanaan_peserta_id_pelaksanaan_id_key"
    ON "public"."peserta_pelaksanaan"("peserta_id", "pelaksanaan_id");

CREATE INDEX "peserta_pelaksanaan_pelaksanaan_id_idx" ON "public"."peserta_pelaksanaan"("pelaksanaan_id");

CREATE INDEX "peserta_pelaksanaan_status_pendaftaran_idx" ON "public"."peserta_pelaksanaan"("status_pendaftaran");

ALTER TABLE "public"."kelas" ADD CONSTRAINT "kelas_training_id_fkey"
    FOREIGN KEY ("training_id") REFERENCES "public"."training"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "public"."cabang" ADD CONSTRAINT "cabang_perusahaan_id_fkey"
    FOREIGN KEY ("perusahaan_id") REFERENCES "public"."perusahaan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "public"."peserta" ADD CONSTRAINT "peserta_cabang_id_fkey"
    FOREIGN KEY ("cabang_id") REFERENCES "public"."cabang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "public"."dokumen" ADD CONSTRAINT "dokumen_peserta_id_fkey"
    FOREIGN KEY ("peserta_id") REFERENCES "public"."peserta"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "public"."dokumen" ADD CONSTRAINT "dokumen_pendaftaran_id_fkey"
    FOREIGN KEY ("pendaftaran_id") REFERENCES "public"."peserta_pelaksanaan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "public"."pelaksanaan" ADD CONSTRAINT "pelaksanaan_kelas_id_fkey"
    FOREIGN KEY ("kelas_id") REFERENCES "public"."kelas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "public"."sesi_pelaksanaan" ADD CONSTRAINT "sesi_pelaksanaan_pelaksanaan_id_fkey"
    FOREIGN KEY ("pelaksanaan_id") REFERENCES "public"."pelaksanaan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "public"."peserta_pelaksanaan" ADD CONSTRAINT "peserta_pelaksanaan_peserta_id_fkey"
    FOREIGN KEY ("peserta_id") REFERENCES "public"."peserta"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "public"."peserta_pelaksanaan" ADD CONSTRAINT "peserta_pelaksanaan_pelaksanaan_id_fkey"
    FOREIGN KEY ("pelaksanaan_id") REFERENCES "public"."pelaksanaan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "public"."peserta_pelaksanaan" ADD CONSTRAINT "peserta_pelaksanaan_cabang_id_fkey"
    FOREIGN KEY ("cabang_id") REFERENCES "public"."cabang"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Antrean hanya berisi pendaftaran SIAP yang belum dipakai atau dihapus.
CREATE UNIQUE INDEX "uq_antrean_aktif" ON "public"."peserta_pelaksanaan" ("peserta_id")
    WHERE "pelaksanaan_id" IS NULL AND "deleted_at" IS NULL AND "status_pendaftaran" = 'SIAP';

-- Akses data melalui server. Tidak ada policy untuk klien.
ALTER TABLE "public"."training" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."kelas" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."perusahaan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."cabang" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."peserta" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."dokumen" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."pelaksanaan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."sesi_pelaksanaan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."peserta_pelaksanaan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."tugas_unduh" ENABLE ROW LEVEL SECURITY;

COMMIT;
