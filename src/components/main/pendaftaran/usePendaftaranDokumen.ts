"use client";
import { useState } from "react";
import { useToast } from "@/lib/context/ToastContext";
import type { Jenis, Dok, Pendaftaran } from "@/lib/mock/types";
/**
 * State dokumen form pendaftaran: file pengganti yang menunggu konfirmasi
 * dan pelepasan object URL file lama.
 */
export function usePendaftaranDokumen(
  f: Pendaftaran,
  set: <K extends keyof Pendaftaran>(k: K, v: Pendaftaran[K]) => void,
) {
  const { notify } = useToast();
  const [pending, setPending] = useState<Partial<Record<Jenis, Dok>>>({});
  const [ganti, setGanti] = useState(false);
  const pilihFile = (j: Jenis, file?: File) => {
    if (!file) return;
    if (!/^(image\/(png|jpeg)|application\/pdf)$/.test(file.type)) {
      return notify("error", "Format ditolak", "Gunakan png, jpg, jpeg, atau pdf.");
    }
    if (file.size > 3 * 1024 * 1024) {
      return notify("error", "Ukuran terlalu besar", "Maksimal 3 MB per file.");
    }
    const dok = { nama: file.name, url: URL.createObjectURL(file), mime: file.type };
    if (f.dok[j]) setPending((p) => ({ ...p, [j]: dok }));
    else set("dok", { ...f.dok, [j]: dok });
  };
  const batalkanGanti = (j: Jenis) => {
    const p = pending[j];
    if (p) URL.revokeObjectURL(p.url);
    setPending((s) => {
      const n = { ...s };
      delete n[j];
      return n;
    });
  };
  // File lama baru dilepas setelah konfirmasi (di produksi: hapus objek di bucket pada titik ini).
  const lepasFileLama = () => {
    (Object.keys(pending) as Jenis[]).forEach((k) => {
      const u = f.dok[k]?.url;
      if (u?.startsWith("blob:")) URL.revokeObjectURL(u);
    });
  };
  return { pending, ganti, setGanti, pilihFile, batalkanGanti, lepasFileLama };
}
