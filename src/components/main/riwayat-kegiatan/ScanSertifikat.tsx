"use client";

import Button from "@/components/ui/button/Button";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DokumenChips from "@/components/main/pendaftaran/DokumenChips";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import type { PesertaRiwayat } from "@/lib/data/bacaRiwayat";

import { useScanSertifikat } from "./useScanSertifikat";

export default function ScanSertifikat({ peserta }: { peserta: PesertaRiwayat }) {
  const { sibuk, konfirmasi, setKonfirmasi, unggah, putuskan, sesiHabis } =
    useScanSertifikat(peserta);

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {peserta.scan && (
        <DokumenChips
          dok={{ SURAT_KERJA: peserta.scan }}
          tampil={["SURAT_KERJA"]}
          nama={{ SURAT_KERJA: "Scan sertifikat" }}
        />
      )}
      {peserta.pending ? (
        <>
          <DokumenChips
            dok={{ SURAT_KERJA: peserta.pending }}
            tampil={["SURAT_KERJA"]}
            nama={{ SURAT_KERJA: "Scan pengganti" }}
          />
          <Button size="sm" disabled={sibuk} onClick={() => setKonfirmasi(true)}>
            Ganti
          </Button>
          <Button size="sm" variant="outline" disabled={sibuk} onClick={() => setKonfirmasi(false)}>
            Batal
          </Button>
        </>
      ) : (
        <label className="text-gray-700 dark:text-gray-300">
          {peserta.scan ? "Pilih pengganti" : "Unggah scan sertifikat"}
          <input
            className="ml-2"
            type="file"
            accept=".png,.jpg,.jpeg,.pdf"
            disabled={sibuk}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void unggah(file);
            }}
          />
        </label>
      )}
      <ConfirmDialog
        isOpen={konfirmasi !== null}
        onClose={() => setKonfirmasi(null)}
        variant="warning"
        title={konfirmasi ? "Ganti scan sertifikat?" : "Batalkan penggantian?"}
        message={
          konfirmasi
            ? "Scan lama akan dipindahkan ke arsip."
            : "Scan pengganti akan dipindahkan ke arsip."
        }
        confirmLabel={konfirmasi ? "Ya, ganti" : "Ya, batalkan"}
        onConfirm={putuskan}
      />
      {sesiHabis && <SesiHabisDialog />}
    </div>
  );
}
