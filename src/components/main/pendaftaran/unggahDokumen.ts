import type { Jenis } from "@/lib/mock/types";
import type { HasilData } from "@/lib/data/pesertaInput";
import type { DokTerunggah } from "@/lib/data/kelolaDokumen";

export function unggahDokumen(
  xhr: XMLHttpRequest,
  pendaftaranId: string,
  jenis: Jenis,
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
      if (e.lengthComputable) progress((e.loaded / e.total) * 95);
    };
    xhr.onload = () => {
      resolve(xhr.response ?? { sukses: false, kode: "UNGGAH_TERPUTUS" });
    };
    xhr.onerror = xhr.ontimeout = () => resolve({ sukses: false, kode: "UNGGAH_TERPUTUS" });
    xhr.onabort = () => resolve({ sukses: false, kode: "UNGGAH_DIBATALKAN" });
    xhr.send(form);
  });
}
