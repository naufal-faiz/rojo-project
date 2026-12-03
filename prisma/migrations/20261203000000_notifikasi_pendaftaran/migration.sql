CREATE TYPE "public"."JenisNotifikasiAktivitas" AS ENUM (
    'MASUK_ANTREAN', 'DIKEMBALIKAN', 'DIKIRIM_ULANG'
);

CREATE TABLE "public"."notifikasi_aktivitas" (
    "id" UUID NOT NULL,
    "pendaftaran_id" UUID NOT NULL,
    "aktor_id" UUID NOT NULL,
    "jenis" "public"."JenisNotifikasiAktivitas" NOT NULL,
    "alasan" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notifikasi_aktivitas_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "notifikasi_aktivitas_alasan_check"
        CHECK ("jenis" <> 'DIKEMBALIKAN' OR ("alasan" IS NOT NULL AND "alasan" ~ '[^[:space:]]')),
    CONSTRAINT "notifikasi_aktivitas_pendaftaran_id_fkey"
        FOREIGN KEY ("pendaftaran_id") REFERENCES "public"."peserta_pelaksanaan"("id")
        ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "public"."notifikasi_penerima" (
    "notifikasi_id" UUID NOT NULL,
    "pengguna_id" UUID NOT NULL,
    "dibaca_at" TIMESTAMP(3),
    CONSTRAINT "notifikasi_penerima_pkey" PRIMARY KEY ("notifikasi_id", "pengguna_id"),
    CONSTRAINT "notifikasi_penerima_notifikasi_id_fkey"
        FOREIGN KEY ("notifikasi_id") REFERENCES "public"."notifikasi_aktivitas"("id")
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "notifikasi_aktivitas_pendaftaran_id_created_at_idx"
    ON "public"."notifikasi_aktivitas"("pendaftaran_id", "created_at");
CREATE INDEX "notifikasi_penerima_pengguna_id_dibaca_at_idx"
    ON "public"."notifikasi_penerima"("pengguna_id", "dibaca_at");

ALTER TABLE "public"."notifikasi_aktivitas" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."notifikasi_penerima" ENABLE ROW LEVEL SECURITY;
