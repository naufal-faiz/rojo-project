"use client";

import { useRef } from "react";
import Button from "@/components/ui/button/Button";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import DokumenChips from "@/components/main/pendaftaran/DokumenChips";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import type { PesertaRiwayat } from "@/lib/data/bacaRiwayat";
import { FileUpload } from "@/icons";

import { useScanSertifikat } from "./useScanSertifikat";
import { useIzin } from "@/lib/context/AksesContext";

export default function ScanSertifikat({ peserta }: { peserta: PesertaRiwayat }) {
  const kelola = useIzin("kelola_permohonan");
  const { sibuk, konfirmasi, setKonfirmasi, unggah, putuskan, sesiHabis } =
    useScanSertifikat(peserta);
  const input = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-gray-50 p-2 dark:bg-white/5">
      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Scan sertifikat</span>
      {peserta.scan && (
        <DokumenChips
          dok={{ SURAT_KERJA: peserta.scan }}
          tampil={["SURAT_KERJA"]}
          nama={{ SURAT_KERJA: "Scan sertifikat" }}
        />
      )}
      {kelola &&
        (peserta.pending ? (
          <>
            <DokumenChips
              dok={{ SURAT_KERJA: peserta.pending }}
              tampil={["SURAT_KERJA"]}
              nama={{ SURAT_KERJA: "Scan pengganti" }}
            />
            <Button size="sm" disabled={sibuk} onClick={() => setKonfirmasi(true)}>
              Ganti
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={sibuk}
              onClick={() => setKonfirmasi(false)}
            >
              Batal
            </Button>
          </>
        ) : (
          <>
            <Button
              size="sm"
              variant="outline"
              startIcon={<FileUpload className="size-4" />}
              disabled={sibuk}
              onClick={() => input.current?.click()}
            >
              {sibuk ? "Mengunggah…" : peserta.scan ? "Pilih scan pengganti" : "Unggah sertifikat"}
            </Button>
            <span className="text-xs text-gray-600 dark:text-gray-400">
              PDF, JPG, PNG · maks. 3 MB
            </span>
            <input
              ref={input}
              hidden
              type="file"
              accept=".png,.jpg,.jpeg,.pdf"
              disabled={sibuk}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void unggah(file);
              }}
            />
          </>
        ))}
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
