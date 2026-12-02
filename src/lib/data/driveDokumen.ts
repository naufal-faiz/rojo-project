import { createHash } from "node:crypto";
import { folderEnv, GalatDrive, type Drive } from "./googleDrive";

const files = "/drive/v3/files";

export async function cariDrive(drive: Drive, parent: string, id: string) {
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

export async function arsipkanDrive(drive: Drive, id: string, abaikanHilang = false) {
  await pindahDrive(
    drive,
    id,
    folderEnv("GOOGLE_DRIVE_ARCHIVE_FOLDER_ID"),
    undefined,
    abaikanHilang,
  );
}

export async function pindahDrive(
  drive: Drive,
  id: string,
  tujuan: string,
  indukLama?: string,
  abaikanHilang = false,
) {
  const path = `${files}/${encodeURIComponent(id)}`;
  const cek = await drive(`${path}?fields=parents`).catch((error: unknown) => {
    if (abaikanHilang && error instanceof GalatDrive && error.status === 404) return null;
    throw error;
  });
  if (!cek) return;
  const { parents = [] } = await cek.json();
  const asal = parents.filter((parent: string) => parent !== tujuan);
  if (parents.includes(tujuan) && !asal.length) return;
  if (indukLama && (asal.length !== 1 || asal[0] !== indukLama)) {
    throw new GalatDrive("DRIVE_TIDAK_TERSEDIA");
  }
  const params = new URLSearchParams({ fields: "id" });
  if (!parents.includes(tujuan)) params.set("addParents", tujuan);
  if (asal.length) params.set("removeParents", asal.join(","));
  await drive(`${path}?${params}`, { method: "PATCH" });
}
