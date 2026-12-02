"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { unggahDokumen, hasilGagalUnggah } from "@/components/main/pendaftaran/unggahDokumen";
import { cekFileDokumen } from "@/lib/data/dokumenInput";
import { putuskanDokumenAction } from "@/lib/data/action/dokumenAction";
import type { PesertaRiwayat } from "@/lib/data/bacaRiwayat";

export function useScanSertifikat(peserta: PesertaRiwayat) {
  const [sibuk, setSibuk] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState<boolean | null>(null);
  const toast = useHasilPeserta("DRIVE_TIDAK_TERSEDIA");
  const router = useRouter();

  const unggah = async (file: File, idUnggahan = crypto.randomUUID()) => {
    const galat = cekFileDokumen(file);
    if (galat) return toast.laporkan(galat);
    setSibuk(true);
    const xhr = new XMLHttpRequest();
    const title = "Mengunggah scan sertifikat";
    const progress = { title, message: file.name, cancel: () => xhr.abort() };
    const id = toast.startProgress({ ...progress, percent: 0 });
    const hasil = await unggahDokumen(xhr, peserta.id, "SERTIFIKAT", idUnggahan, file, (percent) =>
      toast.updateProgress(id, { ...progress, percent }),
    );
    setSibuk(false);
    if (hasil.sukses) {
      toast.finishProgress(id, {
        variant: "success",
        title: hasil.data.pending ? "Scan pengganti siap ditinjau" : "Scan sertifikat tersimpan",
        message: file.name,
      });
      router.refresh();
    } else {
      toast.finishProgress(
        id,
        hasilGagalUnggah(hasil.kode, () => void unggah(file, idUnggahan)),
      );
      if (hasil.kode === "SESI_HABIS") toast.laporkan(hasil.kode);
    }
  };

  const putuskan = async () => {
    const id = peserta.pending?.id;
    if (!id || konfirmasi === null) return;
    setSibuk(true);
    const hasil = await toast.jalankan(() =>
      putuskanDokumenAction(peserta.id, "SERTIFIKAT", id, konfirmasi),
    );
    setSibuk(false);
    setKonfirmasi(null);
    if (hasil.sukses) {
      const title = konfirmasi ? "Scan sertifikat diganti" : "Penggantian dibatalkan";
      toast.notify("success", title, "Scan dipindahkan ke arsip.");
      router.refresh();
    }
  };

  return { sibuk, konfirmasi, setKonfirmasi, unggah, putuskan, sesiHabis: toast.sesiHabis };
}
