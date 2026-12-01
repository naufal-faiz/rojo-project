import { batasDokumen } from "./dokumenInput";

const batasForm = batasDokumen + 16384;

export async function bacaFormDokumen(request: Request) {
  if (Number(request.headers.get("content-length")) > batasForm) return null;
  const reader = request.body?.getReader();
  if (!reader) return new FormData();

  const data = new Uint8Array(batasForm);
  let ukuran = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (ukuran + value.byteLength > batasForm) {
        await reader.cancel().catch(() => {});
        return null;
      }
      data.set(value, ukuran);
      ukuran += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  const headers = { "Content-Type": request.headers.get("Content-Type") ?? "" };
  return new Response(data.subarray(0, ukuran), { headers }).formData();
}
