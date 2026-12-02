import { prisma } from "@/lib/prisma";
import type { JenisUnggahan } from "./dokumenInput";
import type { HasilData } from "./pesertaInput";
import { arsipkanDrive } from "./driveDokumen";
import { klienDrive } from "./googleDrive";
import { hasilDok, target, transaksi, type DokTerunggah } from "./kelolaDokumen";

export async function putuskanUnggahan(
  pendaftaranId: string,
  jenis: JenisUnggahan,
  id: string,
  setuju: boolean,
) {
  return prisma.$transaction(async (tx): Promise<HasilData<DokTerunggah | null>> => {
    const t = await target(tx, pendaftaranId, jenis);
    if (!t) return { sukses: false, kode: "PENDAFTARAN_DIPAKAI" };
    const baru = await tx.dokumen.findFirst({ where: { ...t.where, id } });
    if (!baru) return { sukses: false, kode: "DATA_BERUBAH" };
    if (setuju && baru.status === "AKTIF") return { sukses: true, data: hasilDok(baru) };
    if (!setuju && baru.status === "ARSIP") return { sukses: true, data: null };
    if (baru.status !== "PENDING") return { sukses: false, kode: "DATA_BERUBAH" };
    const arsip = setuju
      ? await tx.dokumen.findFirst({
          where: { ...t.where, id: baru.menggantikanId ?? "", status: "AKTIF" },
        })
      : baru;
    if (!arsip) return { sukses: false, kode: "DATA_BERUBAH" };
    await arsipkanDrive(await klienDrive(), arsip.driveFileId, true);
    await tx.dokumen.update({
      where: { id: arsip.id },
      data: {
        status: "ARSIP",
        pending: false,
        archivedAt: new Date(),
      },
    });
    if (!setuju) return { sukses: true, data: null };
    const aktif = await tx.dokumen.update({
      where: { id },
      data: { status: "AKTIF", pending: false },
    });
    return { sukses: true, data: hasilDok(aktif) };
  }, transaksi);
}
