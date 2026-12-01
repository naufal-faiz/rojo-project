import { randomUUID } from "node:crypto";

const folderMime = "application/vnd.google-apps.folder";

export function apiDrive(token) {
  return async (path, body) => {
    const response = await fetch(`https://www.googleapis.com/drive/v3/${path}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error(`Google Drive API gagal (HTTP ${response.status}).`);
    return response.json();
  };
}

export async function siapkanFolder(api, jenis, parent, existingId) {
  if (existingId) return existingId;
  const filter = new URLSearchParams({
    q:
      `trashed = false and mimeType = '${folderMime}' and '${parent}' in parents ` +
      `and appProperties has { key='rojo_folder' and value='${jenis}' }`,
    fields: "files(id),nextPageToken",
    pageSize: "2",
  });
  const { files, nextPageToken } = await api(`files?${filter}`);
  if (files.length > 1 || nextPageToken) {
    throw new Error("Lebih dari satu folder setup ditemukan. Pilih folder yang benar di .env.");
  }
  if (files.length === 1) return files[0].id;
  const folder = await api("files?fields=id", {
    name: randomUUID(),
    mimeType: folderMime,
    parents: [parent],
    description: `Rojo Safety Admin - ${jenis}. Jangan ubah folder ini secara manual.`,
    appProperties: { rojo_folder: jenis },
  });
  return folder.id;
}

export async function cekFolder(api, id, parent) {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("ID folder Google Drive tidak valid.");
  const fields = "mimeType,trashed,parents,capabilities(canAddChildren)";
  const folder = await api(`files/${id}?fields=${fields}`);
  if (folder.mimeType !== folderMime || folder.trashed || !folder.capabilities?.canAddChildren) {
    throw new Error("Folder harus aktif dan memberi akses menambah file.");
  }
  if (parent && !folder.parents?.includes(parent)) {
    throw new Error("Folder arsip harus berada di dalam folder induk.");
  }
  let cursor;
  do {
    const query = new URLSearchParams({ fields: "nextPageToken,permissions(type)" });
    if (cursor) query.set("pageToken", cursor);
    const { permissions, nextPageToken } = await api(`files/${id}/permissions?${query}`);
    if (permissions?.some(({ type }) => type === "anyone" || type === "domain")) {
      throw new Error("Atur akses folder ke Dibatasi sebelum melanjutkan.");
    }
    cursor = nextPageToken;
  } while (cursor);
}
