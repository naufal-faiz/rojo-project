import {
  S3Client,
  GetObjectCommand,
  DeleteObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";

function laporGalatR2(operasi: "unggah" | "hapus", error: unknown) {
  const kodeDikenal = [
    "AccessDenied",
    "InvalidAccessKeyId",
    "SignatureDoesNotMatch",
    "NoSuchBucket",
    "InvalidRequest",
    "AuthorizationHeaderMalformed",
    "PermanentRedirect",
    "NotImplemented",
    "ECONNRESET",
    "ETIMEDOUT",
    "ENOTFOUND",
    "EAI_AGAIN",
    "TimeoutError",
    "AbortError",
  ];
  const respons = error as {
    name?: string;
    code?: string;
    $metadata?: { httpStatusCode?: number };
  };
  const kode = [respons?.code, respons?.name].find((v) => v && kodeDikenal.includes(v));
  const status = respons?.$metadata?.httpStatusCode;
  const http = typeof status === "number" && status >= 100 && status <= 599 ? status : "-";
  console.warn(`R2 ${operasi} ZIP gagal (HTTP ${http}, kode ${kode ?? "tidak diketahui"}).`);
}

export function r2Zip() {
  const { R2_ACCOUNT_ID, R2_ZIP_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
  if (
    !R2_ACCOUNT_ID ||
    !/^[a-f0-9]{32}$/i.test(R2_ACCOUNT_ID) ||
    !R2_ZIP_BUCKET ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY
  )
    throw Error("ZIP_GAGAL");
  return {
    client: new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    }),
    Bucket: R2_ZIP_BUCKET,
  };
}

export async function tautanZip(Key: string, durasi: number) {
  const { client, Bucket } = r2Zip();
  try {
    return await getSignedUrl(client, new GetObjectCommand({ Bucket, Key }), { expiresIn: durasi });
  } finally {
    client.destroy();
  }
}

export async function unggahZip(Key: string, alamat: string, nama: string, signal: AbortSignal) {
  const { size } = await stat(alamat);
  const encoded = encodeURIComponent(nama).replace(
    /[!'()*]/g,
    (c) => "%" + c.charCodeAt(0).toString(16),
  );
  const { client, Bucket } = r2Zip();
  const Body = createReadStream(alamat);
  try {
    await client.send(
      new PutObjectCommand({
        Bucket,
        Key,
        Body,
        ContentType: "application/zip",
        ContentDisposition: `attachment; filename="dokumen.zip"; filename*=UTF-8''${encoded}`,
        ContentLength: size,
        CacheControl: "private, no-store",
      }),
      { abortSignal: signal },
    );
  } catch (error) {
    if (!signal.aborted) laporGalatR2("unggah", error);
    throw Error("ZIP_R2_GAGAL");
  } finally {
    Body.destroy();
    client.destroy();
  }
}

export async function hapusZip(Key: string) {
  const { client, Bucket } = r2Zip();
  try {
    await client.send(new DeleteObjectCommand({ Bucket, Key }), {
      abortSignal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    laporGalatR2("hapus", error);
    throw error;
  } finally {
    client.destroy();
  }
}
