import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { TugasUnduh } from "@/lib/generated/prisma/client";
import type { TargetZip, TugasZip } from "./zipTypes";
import { manifestZip } from "./manifestZip";
import { pesanGalat, type KodeGalat } from "./galat";
import { kunciPeserta } from "./kunciPeserta";

export function ringkasZip(r: TugasUnduh): TugasZip {
  const kode =
    r.pesanGalat && Object.hasOwn(pesanGalat, r.pesanGalat) ? (r.pesanGalat as KodeGalat) : null;
  const habis =
    r.status === "SELESAI" && (!r.pathHasil || (r.kedaluwarsaAt?.getTime() ?? 0) <= Date.now());
  return {
    id: r.id,
    tipe: r.tipe,
    targetId: r.targetId,
    status: habis ? "GAGAL" : r.status,
    kode: habis ? "ZIP_TIDAK_SIAP" : kode,
    fileSelesai: r.fileSelesai,
    totalFile: r.totalFile,
    percent:
      r.status === "SELESAI" && !habis
        ? 100
        : r.totalByte > BigInt(0)
          ? Math.min(99, Number((r.byteSelesai * BigInt(100)) / r.totalByte))
          : 0,
    tahap: habis ? "Kedaluwarsa" : (r.tahap ?? "Menyiapkan"),
    dibuat: r.createdAt.toISOString(),
  };
}

export async function buatTugasZip(target: TargetZip, user: string) {
  const manifest = await manifestZip(target);
  if (!manifest) return null;
  const prefix = `zip/${manifest.fingerprint}/`;
  return prisma.$transaction(async (tx) => {
    await kunciPeserta(tx, `zip:${user}:${manifest.fingerprint}`);
    const lama = await tx.tugasUnduh.findFirst({
      where: {
        dibuatOleh: user,
        ...target,
        pathHasil: { startsWith: prefix },
        OR: [
          { status: "ANTRE" },
          { status: { in: ["BERJALAN", "SELESAI"] }, kedaluwarsaAt: { gt: new Date() } },
        ],
      },
      orderBy: { createdAt: "desc" },
    });
    if (lama) return ringkasZip(lama);
    const id = randomUUID();
    const row = await tx.tugasUnduh.create({
      data: {
        id,
        ...target,
        dibuatOleh: user,
        tahap: "Menyiapkan",
        totalFile: manifest.files.length,
        totalByte: BigInt(manifest.files.reduce((n, file) => n + file.ukuran, 0)),
        pathHasil: `${prefix}${id}.zip`,
      },
    });
    return ringkasZip(row);
  });
}
