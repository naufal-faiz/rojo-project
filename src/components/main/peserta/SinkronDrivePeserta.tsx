"use client";

import { useState } from "react";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { useHasilPeserta } from "@/components/main/common/useHasilPeserta";
import { cekDriveAction, pulihkanNamaDriveAction } from "@/lib/data/action/sinkronDriveAction";
import type { StatusSinkronDrive } from "@/lib/data/sinkronDrive";
import { useIzin } from "@/lib/context/AksesContext";

const label = {
  HILANG: "File hilang atau tidak dapat diakses",
  ISI_BERUBAH: "Isi file berubah",
  NAMA_BERUBAH: "Nama file di Drive berubah",
};

export default function SinkronDrivePeserta({ id }: { id: string }) {
  const kelola = useIzin("kelola_peserta");
  const [status, setStatus] = useState<StatusSinkronDrive>();
  const [sibuk, setSibuk] = useState(false);
  const [pilihan, setPilihan] = useState<string | null>(null);
  const toast = useHasilPeserta("DRIVE_TIDAK_TERSEDIA");

  const cek = async () => {
    const hasil = await toast.jalankan(() => cekDriveAction(id));
    if (hasil.sukses) setStatus(hasil.data);
  };
  const periksa = async () => {
    setSibuk(true);
    await cek();
    setSibuk(false);
  };
  const pulihkan = async () => {
    if (!pilihan) return;
    setSibuk(true);
    const hasil = await toast.jalankan(() => pulihkanNamaDriveAction(id, pilihan));
    if (hasil.sukses) {
      toast.notify("success", "Nama dipulihkan", "Nama file di Google Drive kembali sesuai.");
      await cek();
    }
    setPilihan(null);
    setSibuk(false);
  };

  return (
    <section className="mt-3 border-t border-gray-200 pt-3 dark:border-gray-800">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={periksa} disabled={sibuk}>
          {sibuk ? "Memeriksa Drive…" : "Cek dokumen Drive"}
        </Button>
        {status && (
          <Badge size="sm" color={status.masalah.length ? "warning" : "success"}>
            {status.masalah.length
              ? "Drive tidak sinkron"
              : status.diperiksa
                ? "Drive sinkron"
                : "Belum ada dokumen aktif"}
          </Badge>
        )}
      </div>
      {status && status.masalah.length > 0 && (
        <ul className="mt-2 max-h-36 space-y-2 overflow-y-auto text-sm">
          {status.masalah.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate">{item.nama}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{label[item.status]}</p>
              </div>
              {item.status === "NAMA_BERUBAH" ? (
                kelola && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={sibuk}
                    onClick={() => setPilihan(item.id)}
                  >
                    Pulihkan nama
                  </Button>
                )
              ) : (
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {item.jenis === "SERTIFIKAT"
                    ? "Unggah pengganti dari Riwayat Kegiatan."
                    : "Unggah ulang dari Pendaftaran."}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        isOpen={pilihan !== null}
        onClose={() => setPilihan(null)}
        title="Pulihkan nama file di Drive?"
        message="Nama file dikembalikan ke UUID jika isi file masih sama."
        confirmLabel="Pulihkan nama"
        onConfirm={pulihkan}
        isLoading={sibuk}
      />
      {toast.sesiHabis && <SesiHabisDialog />}
    </section>
  );
}
