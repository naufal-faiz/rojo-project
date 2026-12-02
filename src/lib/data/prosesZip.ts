import { createWriteStream } from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { ZipFile } from "yazl";
import type { TugasUnduh } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { manifestZip } from "./manifestZip";
import { klienDrive, GalatDrive } from "./googleDrive";
import { ambilFileZip, type ProgresZip } from "./driveZipFiles";
import { hapusZip, unggahZip } from "./r2Zip";
import { masaSewa } from "./workerZipQueue";

function buatMonitor(id: string, progres: ProgresZip, controller: AbortController) {
  const aktif = { id, status: "BERJALAN" } as const;
  let berjalan: Promise<void> | undefined;
  const timer = setInterval(() => {
    if (berjalan || controller.signal.aborted) return;
    berjalan = prisma.tugasUnduh
      .updateMany({
        where: { ...aktif, kedaluwarsaAt: { gt: new Date() } },
        data: {
          tahap: progres.tahap,
          byteSelesai: BigInt(progres.byte),
          fileSelesai: progres.file,
          kedaluwarsaAt: new Date(Date.now() + masaSewa),
        },
      })
      .then((r) => {
        if (!r.count) controller.abort();
      })
      .catch(() => controller.abort())
      .finally(() => {
        berjalan = undefined;
      });
  }, 1000);
  return async () => {
    clearInterval(timer);
    await berjalan;
  };
}

export async function prosesZip(job: TugasUnduh, tutup: AbortSignal) {
  const controller = new AbortController();
  const signal = AbortSignal.any([controller.signal, tutup]);
  const progres = { byte: 0, file: 0, tahap: "Menyiapkan" };
  const stop = buatMonitor(job.id, progres, controller);
  const where = { id: job.id, status: "BERJALAN" } as const;
  let folder: string | undefined;
  let selesaiUnggah = false;
  try {
    const data = await manifestZip(job);
    const key = job.pathHasil;
    if (!data || key !== `zip/${data.fingerprint}/${job.id}.zip`)
      throw Error("ZIP_DOKUMEN_BERUBAH");
    const induk = process.env.UNDUH_TMP_DIR || tmpdir();
    await mkdir(induk, { recursive: true });
    folder = await mkdtemp(join(induk, "rojo-zip-"));
    progres.tahap = "Mengambil dari Drive";
    const files = await ambilFileZip(data.files, await klienDrive(signal), folder, progres, signal);
    progres.tahap = "Membuat ZIP";
    const zip = new ZipFile();
    const output = zip.outputStream;
    if (!(output instanceof Readable)) throw Error("ZIP_GAGAL");
    zip.on("error", (error) => output.destroy(error));
    const alamat = join(folder, "hasil.zip");
    const tulis = pipeline(output, createWriteStream(alamat), { signal });
    for (const file of files) zip.addFile(file.lokasi, file.entry, { compress: false });
    zip.end();
    await tulis;
    progres.tahap = "Menyimpan ZIP";
    await unggahZip(key, alamat, data.namaFile, signal);
    selesaiUnggah = true;
    await stop();
    signal.throwIfAborted();
    const jam = Number(process.env.UNDUH_TTL_JAM ?? 6);
    const ttl = Number.isFinite(jam) && jam > 0 ? Math.min(jam, 24) : 6;
    const disimpan = await prisma.tugasUnduh.updateMany({
      where: { ...where, kedaluwarsaAt: { gt: new Date() } },
      data: {
        status: "SELESAI",
        tahap: "Siap",
        fileSelesai: job.totalFile,
        byteSelesai: job.totalByte,
        kedaluwarsaAt: new Date(Date.now() + ttl * 3600000),
      },
    });
    if (disimpan.count) selesaiUnggah = false;
  } catch (error) {
    await stop();
    const kode = signal.aborted
      ? "ZIP_TERPUTUS"
      : error instanceof GalatDrive
        ? error.kode
        : error instanceof Error &&
            (error.message === "ZIP_DOKUMEN_BERUBAH" || error.message === "ZIP_R2_GAGAL")
          ? error.message
          : "ZIP_GAGAL";
    await prisma.tugasUnduh.updateMany({
      where,
      data: { status: "GAGAL", tahap: "Gagal", pesanGalat: kode, kedaluwarsaAt: new Date() },
    });
  } finally {
    await stop();
    if (selesaiUnggah && job.pathHasil) await hapusZip(job.pathHasil).catch(() => {});
    if (folder) await rm(folder, { recursive: true, force: true });
  }
}
