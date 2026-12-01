import type { HasilData } from "@/lib/data/pesertaInput";

export async function apiUnduhan<T>(path = "", options?: RequestInit): Promise<HasilData<T>> {
  try {
    const res = await fetch("/api/unduhan" + path, { ...options, cache: "no-store" });
    if (res.status === 401) return { sukses: false, kode: "SESI_HABIS" };
    return await res.json();
  } catch {
    return { sukses: false, kode: "ZIP_GAGAL" };
  }
}
