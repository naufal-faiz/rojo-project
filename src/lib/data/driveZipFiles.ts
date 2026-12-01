import { createHash } from "node:crypto";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { setTimeout as jeda } from "node:timers/promises";
import { join } from "node:path";
import { GalatDrive, type Drive } from "./googleDrive";
import type { ManifestZip } from "./manifestZip";

type FileZip = ManifestZip["files"][number];
export type ProgresZip = { byte: number; file: number; tahap: string };

async function* bacaBody(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  try {
    for (;;) {
      const hasil = await reader.read();
      if (hasil.done) return;
      yield hasil.value;
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

async function ambilFile(
  drive: Drive,
  file: FileZip,
  lokasi: string,
  p: ProgresZip,
  signal: AbortSignal,
) {
  for (let upaya = 0; ; upaya++) {
    let byte = 0;
    try {
      signal.throwIfAborted();
      const response = await drive(
        `/drive/v3/files/${encodeURIComponent(file.driveFileId)}?alt=media`,
      );
      if (!response.body) throw Error("ZIP_GAGAL");
      const md5 = createHash("md5");
      await pipeline(
        bacaBody(response.body),
        async function* (source: AsyncIterable<Uint8Array>) {
          for await (const chunk of source) {
            if (byte + chunk.length > file.ukuran) throw Error("ZIP_DOKUMEN_BERUBAH");
            byte += chunk.length;
            p.byte += chunk.length;
            md5.update(chunk);
            yield chunk;
          }
        },
        createWriteStream(lokasi),
        { signal },
      );
      if (byte !== file.ukuran || md5.digest("hex") !== file.checksumMd5) {
        throw Error("ZIP_DOKUMEN_BERUBAH");
      }
      p.file++;
      return { lokasi, entry: file.entry };
    } catch (error) {
      p.byte -= byte;
      if (
        signal.aborted ||
        upaya === 2 ||
        (error instanceof Error && error.message === "ZIP_DOKUMEN_BERUBAH") ||
        (error instanceof GalatDrive && error.kode === "DRIVE_LOGIN_ULANG")
      )
        throw error;
      await jeda(300 * 2 ** upaya, undefined, { signal });
    }
  }
}

export async function ambilFileZip(
  files: FileZip[],
  drive: Drive,
  folder: string,
  p: ProgresZip,
  signal: AbortSignal,
) {
  const hasil: { lokasi: string; entry: string }[] = [];
  const jumlah = Number(process.env.DRIVE_CONCURRENCY ?? 4);
  const concurrency = Number.isInteger(jumlah) ? Math.min(6, Math.max(4, jumlah)) : 4;
  for (let indeks = 0; indeks < files.length; indeks += concurrency) {
    const batch = files.slice(indeks, indeks + concurrency);
    const selesai = await Promise.allSettled(
      batch.map((file, i) => ambilFile(drive, file, join(folder, `doc-${indeks + i}`), p, signal)),
    );
    for (const item of selesai) {
      if (item.status === "rejected") throw item.reason;
      hasil.push(item.value);
    }
  }
  return hasil;
}
