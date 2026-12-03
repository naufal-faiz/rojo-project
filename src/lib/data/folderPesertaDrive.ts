import type { Prisma } from "@/lib/generated/prisma/client";
import { cariDrive, pindahDrive } from "./driveDokumen";
import { folderEnv, GalatDrive, type Drive } from "./googleDrive";
import { kunciPeserta } from "./kunciPeserta";

const mimeType = "application/vnd.google-apps.folder";

async function folder(drive: Drive, induk: string, nama: string) {
  const lama = await cariDrive(drive, induk, nama);
  if (lama && lama.mimeType !== mimeType) throw new GalatDrive("DRIVE_TIDAK_TERSEDIA");
  if (lama) return lama.id;
  const hasil = await drive("/drive/v3/files?fields=id", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: nama,
      parents: [induk],
      mimeType,
      description: "Dikelola Rojo Safety Admin. Jangan edit folder ini secara manual.",
    }),
  });
  return (await hasil.json()).id as string;
}

export function folderSertifikat(drive: Drive, folderInduk: string) {
  return folder(drive, folderInduk, "sertifikat");
}

export async function folderPeserta(
  tx: Prisma.TransactionClient,
  drive: Drive,
  pesertaId: string,
  driveFolderId: string | null,
) {
  const root = folderEnv("GOOGLE_DRIVE_ROOT_FOLDER_ID");
  const sudahAda = await cariDrive(drive, root, "Data Peserta");
  if (sudahAda && sudahAda.mimeType !== mimeType) throw new GalatDrive("DRIVE_TIDAK_TERSEDIA");
  if (!sudahAda) await kunciPeserta(tx, `folder-data-peserta:${root}`);
  const induk = sudahAda?.id ?? (await folder(drive, root, "Data Peserta"));
  const lama = driveFolderId ?? (await cariDrive(drive, root, pesertaId))?.id;
  if (!lama) return folder(drive, induk, pesertaId);
  await pindahDrive(drive, lama, induk, root);
  return lama;
}
