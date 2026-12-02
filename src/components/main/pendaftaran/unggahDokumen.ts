import { pesanGalat, type KodeGalat } from "@/lib/data/galat";
import type { ToastResult } from "@/lib/context/toastTypes";
import type { JenisUnggahan } from "@/lib/data/dokumenInput";
import type { HasilData } from "@/lib/data/pesertaInput";
import type { DokTerunggah } from "@/lib/data/kelolaDokumen";

export function unggahDokumen(
  xhr: XMLHttpRequest,
  pendaftaranId: string,
  jenis: JenisUnggahan,
  id: string,
  file: File,
  progress: (percent: number) => void,
): Promise<HasilData<DokTerunggah>> {
  return new Promise((resolve) => {
    const form = new FormData();
    form.set("pendaftaranId", pendaftaranId);
    form.set("jenis", jenis);
    form.set("id", id);
    form.set("file", file);
    xhr.open("POST", "/api/dokumen");
    xhr.timeout = 95000;
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) progress((e.loaded / e.total) * 95);
    };
    xhr.upload.onload = () => progress(95);
    xhr.onload = () => {
      resolve(xhr.response ?? { sukses: false, kode: "UNGGAH_TERPUTUS" });
    };
    xhr.onerror = xhr.ontimeout = () => resolve({ sukses: false, kode: "UNGGAH_TERPUTUS" });
    xhr.onabort = () => resolve({ sukses: false, kode: "UNGGAH_DIBATALKAN" });
    xhr.send(form);
  });
}

export function hasilGagalUnggah(kode: KodeGalat, cobaLagi: () => void): ToastResult {
  const bisaUlang = kode === "UNGGAH_TERPUTUS" || kode === "UNGGAH_DIBATALKAN";
  return {
    variant: kode === "UNGGAH_DIBATALKAN" || kode === "SESI_HABIS" ? "info" : "error",
    title: "Unggahan belum selesai",
    message: kode === "SESI_HABIS" ? "Masuk kembali untuk melanjutkan." : pesanGalat[kode],
    action: bisaUlang ? { label: "Coba lagi", run: cobaLagi } : undefined,
  };
}
