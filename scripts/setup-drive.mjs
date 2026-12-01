import { randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import { apiDrive, cekFolder, siapkanFolder } from "./drive-folders.mjs";
import { otorisasi, tokenGoogle } from "./drive-oauth.mjs";

const envFile = new URL("../.env", import.meta.url);
const keyRoot = "GOOGLE_DRIVE_ROOT_FOLDER_ID";
const keyArchive = "GOOGLE_DRIVE_ARCHIVE_FOLDER_ID";

async function simpanEnv(entries) {
  let content = await readFile(envFile, "utf8");
  const newline = content.includes("\r\n") ? "\r\n" : "\n";
  for (const [key, value] of Object.entries(entries)) {
    if (!/^[A-Za-z0-9_./-]+$/.test(value)) {
      throw new Error("Google mengembalikan nilai dengan format tidak terduga.");
    }
    const matcher = new RegExp(`^[ \\t]*(?:export[ \\t]+)?${key}[ \\t]*=[^\\r\\n]*`, "gm");
    content = content.match(matcher)
      ? content.replace(matcher, `${key}="${value}"`)
      : `${content.trimEnd()}${newline}${key}="${value}"${newline}`;
  }
  const sementara = new URL(`../.env.drive-${randomUUID()}`, import.meta.url);
  await writeFile(sementara, content, { mode: 0o600, flag: "wx" });
  try {
    await rename(sementara, envFile);
  } finally {
    await rm(sementara, { force: true });
  }
}

function perlu(env, key) {
  if (!env[key]?.trim()) throw new Error(`Isi ${key} di .env lokal terlebih dahulu.`);
  return env[key];
}

async function main(mode) {
  if (!["auth", "folders", "check"].includes(mode)) {
    console.log("Gunakan: node scripts/setup-drive.mjs auth | folders | check");
    process.exitCode = 1;
    return;
  }
  const env = parseEnv(await readFile(envFile, "utf8"));
  perlu(env, "GOOGLE_CLIENT_ID");
  perlu(env, "GOOGLE_CLIENT_SECRET");
  if (mode === "auth") {
    console.log("Pilih akun Drive Rojo Safety di browser yang terbuka.");
    await simpanEnv({ GOOGLE_REFRESH_TOKEN: await otorisasi(env) });
    console.log("Refresh token tersimpan di .env lokal.");
    return;
  }

  const { access_token } = await tokenGoogle(env, {
    grant_type: "refresh_token",
    refresh_token: perlu(env, "GOOGLE_REFRESH_TOKEN"),
  });
  const api = apiDrive(access_token);
  const root =
    mode === "folders"
      ? await siapkanFolder(api, "induk", "root", env[keyRoot])
      : perlu(env, keyRoot);
  await cekFolder(api, root);
  const archive =
    mode === "folders"
      ? await siapkanFolder(api, "arsip", root, env[keyArchive])
      : perlu(env, keyArchive);
  await cekFolder(api, archive, root);
  if (mode === "folders") await simpanEnv({ [keyRoot]: root, [keyArchive]: archive });
  const { storageQuota } = await api("about?fields=storageQuota");
  if (storageQuota?.limit && storageQuota?.usage) {
    const gb = (Number(storageQuota.limit) - Number(storageQuota.usage)) / 1e9;
    console.log(`Kuota tersisa sekitar ${Math.max(0, Math.floor(gb))} GB.`);
  } else {
    console.log("Google tidak melaporkan batas kuota. Periksa paket akun di Google One/Workspace.");
  }
  console.log("Token, folder induk, dan arsip terverifikasi.");
}

main(process.argv[2]).catch((error) => {
  const aman =
    error instanceof Error &&
    /^(Isi |Google |Folder |ID folder |Atur |Lebih |Waktu |Browser |Persetujuan |Pertukaran )/.test(
      error.message,
    );
  console.error(aman ? error.message : "Setup Drive gagal. Periksa .env, izin file, atau koneksi.");
  process.exitCode = 1;
});
