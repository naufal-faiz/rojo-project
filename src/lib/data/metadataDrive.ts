import { GalatDrive, type Drive } from "./googleDrive";

export function alamatFileDrive(id: string) {
  return `/drive/v3/files/${encodeURIComponent(id)}`;
}

export async function metadataDrive(drive: Drive, id: string) {
  try {
    const response = await drive(`${alamatFileDrive(id)}?fields=name,md5Checksum,parents,trashed`);
    return (await response.json()) as {
      name: string;
      md5Checksum?: string;
      parents?: string[];
      trashed?: boolean;
    };
  } catch (error) {
    if (error instanceof GalatDrive && error.status === 404) return null;
    throw error;
  }
}
