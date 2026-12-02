import type { KodeGalat } from "./galat";

export class GalatDrive extends Error {
  readonly kode: KodeGalat;

  constructor(
    kode: KodeGalat,
    readonly status?: number,
  ) {
    super(kode);
    this.kode = kode;
  }
}

async function tangani(response: Response) {
  if (response.ok) return response;
  if (response.status === 401) throw new GalatDrive("DRIVE_LOGIN_ULANG");
  const body = await response.json().catch(() => null);
  if (body?.error?.errors?.some((x: { reason?: string }) => x.reason === "storageQuotaExceeded")) {
    throw new GalatDrive("DRIVE_KUOTA_PENUH");
  }
  throw new GalatDrive("DRIVE_TIDAK_TERSEDIA", response.status);
}

export async function klienDrive(signal?: AbortSignal) {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REFRESH_TOKEN) {
    throw new GalatDrive("DRIVE_LOGIN_ULANG");
  }
  const token = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      refresh_token: GOOGLE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(15000)])
      : AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (token.status === 400 || token.status === 401) throw new GalatDrive("DRIVE_LOGIN_ULANG");
  if (!token.ok) throw new GalatDrive("DRIVE_TIDAK_TERSEDIA");
  const { access_token } = await token.json();
  if (typeof access_token !== "string") throw new GalatDrive("DRIVE_LOGIN_ULANG");

  return async (path: string, init: RequestInit = {}) => {
    const url = new URL(path, "https://www.googleapis.com");
    if (url.origin !== "https://www.googleapis.com") throw new GalatDrive("DRIVE_TIDAK_TERSEDIA");
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${access_token}`);
    const timeout = AbortSignal.timeout(20000);
    return tangani(
      await fetch(url, {
        ...init,
        headers,
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        cache: "no-store",
        redirect: "error",
      }),
    );
  };
}

export type Drive = Awaited<ReturnType<typeof klienDrive>>;
export function folderEnv(key: "GOOGLE_DRIVE_ROOT_FOLDER_ID" | "GOOGLE_DRIVE_ARCHIVE_FOLDER_ID") {
  const id = process.env[key];
  if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) throw new GalatDrive("DRIVE_TIDAK_TERSEDIA");
  return id;
}
