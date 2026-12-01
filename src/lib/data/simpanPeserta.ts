import type { Prisma } from "@/lib/generated/prisma/client";
import { bersihkanPeserta } from "./pesertaInput";

type Tx = Prisma.TransactionClient;
type InputValid = Exclude<ReturnType<typeof bersihkanPeserta>, string>;

async function simpanCabang(
  tx: Tx,
  nama: string | null,
  depot: string | null,
  alamat: string | null,
) {
  if (!nama) return null;
  let perusahaan = await tx.perusahaan.findFirst({
    where: { nama: { equals: nama, mode: "insensitive" }, deletedAt: null },
  });
  if (!perusahaan) perusahaan = await tx.perusahaan.create({ data: { nama } });
  const perusahaanId = perusahaan.id;
  let pusat = await tx.cabang.findFirst({ where: { perusahaanId, tipe: "HQ", deletedAt: null } });
  if (!pusat) {
    pusat = await tx.cabang.create({
      data: { perusahaanId, tipe: "HQ", nama: perusahaan.nama, alamat: depot ? null : alamat },
    });
  }
  if (!depot) return pusat.id;
  const cabang = await tx.cabang.findFirst({
    where: {
      perusahaanId,
      tipe: { not: "HQ" },
      nama: { equals: depot, mode: "insensitive" },
      deletedAt: null,
    },
  });
  if (cabang) return cabang.id;
  return (
    await tx.cabang.create({
      data: { perusahaanId, tipe: "DEPOT", nama: depot, alamat },
    })
  ).id;
}

export async function simpanPeserta(
  tx: Tx,
  valid: InputValid,
  pesertaId: string | null,
  gunakanMaster: boolean,
) {
  const { perusahaan, depot, alamatUsaha, ...identitas } = valid;
  const lama = await tx.peserta.findUnique({ where: { nik: identitas.nik } });
  if (
    pesertaId
      ? lama?.id !== pesertaId || lama.deletedAt
      : lama?.deletedAt || (lama && !gunakanMaster)
  ) {
    return null;
  }
  const cabangId = await simpanCabang(tx, perusahaan, depot, alamatUsaha);
  const data = { ...identitas, cabangId };
  return lama ? tx.peserta.update({ where: { id: lama.id }, data }) : tx.peserta.create({ data });
}
