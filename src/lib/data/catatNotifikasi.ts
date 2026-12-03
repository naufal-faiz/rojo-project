import type { JenisNotifikasiAktivitas, Prisma } from "@/lib/generated/prisma/client";

export async function catatNotifikasi(
  tx: Prisma.TransactionClient,
  input: {
    pendaftaranId: string;
    aktorId: string;
    jenis: JenisNotifikasiAktivitas;
    alasan?: string;
  },
) {
  const role = input.jenis === "DIKEMBALIKAN" ? "marketing" : "administrator";
  const penerima = await tx.$queryRaw<{ id: string }[]>`
    SELECT id
    FROM auth.users
    WHERE raw_app_meta_data ->> 'rojo_role' = ${role}
      AND id <> CAST(${input.aktorId} AS uuid)
      AND deleted_at IS NULL
      AND (banned_until IS NULL OR banned_until <= NOW())
  `;
  await tx.notifikasiAktivitas.create({
    data: {
      ...input,
      penerima: { create: penerima.map(({ id }) => ({ penggunaId: id })) },
    },
  });
}
