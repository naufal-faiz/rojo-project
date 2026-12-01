import { createHash } from "node:crypto";
import { folderEnv, GalatDrive, type Drive } from "./googleDrive";

const files = "/drive/v3/files";

async function cariDrive(drive: Drive, parent: string, id: string) {
  const params = new URLSearchParams({
    q: `trashed = false and '${parent}' in parents and name = '${id}'`,
    fields: "files(id,md5Checksum,size,mimeType)",
    pageSize: "2",
  });
  const result = await (await drive(`${files}?${params}`)).json();
  if (result.files.length > 1) throw new GalatDrive("DRIVE_TIDAK_TERSEDIA");
  return result.files[0] as
    { id: string; md5Checksum?: string; size?: string; mimeType: string } | undefined;
}

export async function folderPeserta(drive: Drive, pesertaId: string) {
  const parent = folderEnv("GOOGLE_DRIVE_ROOT_FOLDER_ID");
  const lama = await cariDrive(drive, parent, pesertaId);
  const mimeType = "application/vnd.google-apps.folder";
  if (lama && lama.mimeType !== mimeType) throw new GalatDrive("DRIVE_TIDAK_TERSEDIA");
  if (lama) return lama.id;
  const hasil = await drive(`${files}?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: pesertaId,
      parents: [parent],
      mimeType,
      description: "Dikelola Rojo Safety Admin. Jangan edit folder ini secara manual.",
    }),
  });
  return (await hasil.json()).id as string;
}

export async function unggahDrive(
  drive: Drive,
  folder: string,
  id: string,
  mime: string,
  bytes: ArrayBuffer,
) {
  const checksum = createHash("md5").update(new Uint8Array(bytes)).digest("hex");
  let file = await cariDrive(drive, folder, id);
  if (!file) {
    const sesi = await drive(
      "/upload/drive/v3/files?uploadType=resumable&fields=id,md5Checksum,size,mimeType",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Upload-Content-Type": mime,
          "X-Upload-Content-Length": String(bytes.byteLength),
        },
        body: JSON.stringify({ name: id, parents: [folder], mimeType: mime }),
      },
    );
    const location = sesi.headers.get("Location");
    if (!location) throw new GalatDrive("DRIVE_TIDAK_TERSEDIA");
    file = await (
      await drive(location, { method: "PUT", headers: { "Content-Type": mime }, body: bytes })
    ).json();
  }
  if (
    !file ||
    file.md5Checksum !== checksum ||
    Number(file.size) !== bytes.byteLength ||
    file.mimeType !== mime
  ) {
    throw new GalatDrive("DRIVE_TIDAK_TERSEDIA");
  }
  return { driveFileId: file.id, checksumMd5: checksum };
}

export async function arsipkanDrive(drive: Drive, id: string) {
  const tujuan = folderEnv("GOOGLE_DRIVE_ARCHIVE_FOLDER_ID");
  const path = `${files}/${encodeURIComponent(id)}`;
  const { parents = [] } = await (await drive(`${path}?fields=parents`)).json();
  const asal = parents.filter((parent: string) => parent !== tujuan);
  if (parents.includes(tujuan) && !asal.length) return;
  const params = new URLSearchParams({ fields: "id" });
  if (!parents.includes(tujuan)) params.set("addParents", tujuan);
  if (asal.length) params.set("removeParents", asal.join(","));
  await drive(`${path}?${params}`, { method: "PATCH" });
}
