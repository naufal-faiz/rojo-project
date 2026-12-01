"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { putuskanDokumenAction } from "@/lib/data/action/dokumenAction";
import { cekFileDokumen } from "@/lib/data/dokumenInput";
import { pesanGalat } from "@/lib/data/galat";
import type { Dok, Jenis, Pendaftaran } from "@/lib/mock/types";
import { unggahDokumen } from "./unggahDokumen";

export function usePendaftaranDokumen(
  f: Pendaftaran,
  simpanAktif: (jenis: Jenis, dok: Dok) => void,
) {
  const h = useHasilPeserta();
  const request = useRef<XMLHttpRequest | null>(null);
  const [unggah, setUnggah] = useState(false);
  const [mutasi, mulai] = useTransition();
  const [ubahPending, setPending] = useState<Partial<Record<Jenis, Dok>>>({});
  const pending = { ...f.dokPending, ...ubahPending };
  const [konfirmasi, setKonfirmasi] = useState<{ jenis: Jenis; terima: boolean } | null>(null);
  const [sesiHabis, setSesiHabis] = useState(false);

  useEffect(() => () => request.current?.abort(), []);

  const mulaiUnggah = async (jenis: Jenis, file: File, id: string) => {
    if (request.current || !f.id) return;
    const xhr = new XMLHttpRequest();
    request.current = xhr;
    setUnggah(true);
    const progress = {
      title: "Mengunggah dokumen",
      message: file.name,
      percent: 0,
      cancel: () => xhr.abort(),
    };
    const toast = h.startProgress(progress);
    const hasil = await unggahDokumen(xhr, f.id, jenis, id, file, (percent) => {
      h.updateProgress(toast, { ...progress, percent });
    });
    request.current = null;
    setUnggah(false);

    if (!hasil.sukses) {
      if (hasil.kode === "SESI_HABIS") setSesiHabis(true);
      h.finishProgress(toast, {
        variant:
          hasil.kode === "UNGGAH_DIBATALKAN" || hasil.kode === "SESI_HABIS" ? "info" : "error",
        title: "Unggahan belum selesai",
        message:
          hasil.kode === "SESI_HABIS" ? "Masuk kembali untuk melanjutkan." : pesanGalat[hasil.kode],
        action:
          hasil.kode === "UNGGAH_TERPUTUS" || hasil.kode === "UNGGAH_DIBATALKAN"
            ? { label: "Coba lagi", run: () => void mulaiUnggah(jenis, file, id) }
            : undefined,
      });
      return;
    }
    if (hasil.data.pending) setPending((s) => ({ ...s, [jenis]: hasil.data.dok }));
    else simpanAktif(jenis, hasil.data.dok);
    h.finishProgress(toast, {
      variant: "success",
      title: "Dokumen diunggah",
      message: hasil.data.pending ? "Tinjau dan konfirmasi file pengganti." : file.name,
    });
  };

  const pilihFile = (jenis: Jenis, file?: File) => {
    if (!file) return;
    const kode = cekFileDokumen(file);
    if (kode) return h.laporkan(kode);
    void mulaiUnggah(jenis, file, crypto.randomUUID());
  };

  const putuskan = () =>
    mulai(async () => {
      if (!konfirmasi) return;
      const { jenis, terima } = konfirmasi;
      const id = pending[jenis]?.id;
      if (!id) return;
      const hasil = await h.jalankan(() => putuskanDokumenAction(f.id, jenis, id, terima));
      setKonfirmasi(null);
      if (!hasil.sukses) return;
      if (hasil.data) simpanAktif(jenis, hasil.data.dok);
      setPending((s) => ({ ...s, [jenis]: undefined }));
      h.notify(
        "success",
        terima ? "Dokumen diganti" : "Penggantian dibatalkan",
        terima ? "File lama dipindahkan ke arsip." : "File lama tetap aktif.",
      );
    });

  return {
    pending: f.id ? pending : (f.dokPending ?? {}),
    pilihFile,
    konfirmasi,
    setKonfirmasi,
    putuskan,
    sibuk: unggah || mutasi,
    sesiHabis: h.sesiHabis || sesiHabis,
  };
}
