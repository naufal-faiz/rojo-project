"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import type { PesertaRiwayat } from "@/lib/data/bacaRiwayat";
import type { EditHasil, KolomHasil, PerubahanHasil } from "@/lib/data/hasilKegiatanTypes";
import type { Permohonan } from "@/lib/mock/types";
import { formatSesi } from "@/lib/mock/sesi";
import RiwayatPesertaTable from "./RiwayatPesertaTable";

export default function RiwayatDetailModal({
  p,
  peserta,
  simpan,
  sibuk,
  onClose,
}: {
  p: Permohonan;
  peserta: PesertaRiwayat[];
  simpan?: (id: string, perubahan: PerubahanHasil[]) => Promise<boolean>;
  sibuk: boolean;
  onClose: () => void;
}) {
  const [edits, setEdits] = useState<Record<string, EditHasil>>({});
  const [konfirmasi, setKonfirmasi] = useState(false);
  const perubahan = Object.entries(edits)
    .map(([id, edit]) => ({ id, edit }))
    .filter(({ edit }) => Object.keys(edit).length > 0);

  const ubah = (peserta: PesertaRiwayat, kolom: KolomHasil, nilai: string) => {
    setEdits((awal) => {
      const edit = { ...awal[peserta.id] };
      const sebelum = edit[kolom]?.sebelum ?? peserta[kolom] ?? "";
      if (nilai === sebelum) delete edit[kolom];
      else edit[kolom] = { sebelum, nilai };
      return { ...awal, [peserta.id]: edit };
    });
  };

  const tutup = () => {
    if (sibuk) return;
    if (perubahan.length) setKonfirmasi(true);
    else onClose();
  };

  return (
    <Modal isOpen onClose={tutup} className="max-w-[940px] p-5">
      <h3 className="pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
        {p.training} · {p.kelas}
      </h3>
      <p className="mb-3 text-xs text-gray-500">
        {formatSesi(p.sesi)} · {p.lokasi || "-"}
      </p>
      {p.status === "DIBATALKAN" ? (
        <div className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
          <p>Permohonan dibatalkan.</p>
          {p.no && <p>Nomor permohonan {p.no}</p>}
          {p.catatan && <p>{p.catatan}</p>}
        </div>
      ) : (
        <>
          <RiwayatPesertaTable
            peserta={peserta}
            skp={p.sertifikasi === "KEMNAKER"}
            edits={edits}
            ubah={ubah}
            sibuk={sibuk || !simpan}
          />
          {simpan && peserta.length > 0 && (
            <div className="flex items-center justify-between gap-3 border-t border-gray-200 pt-3 dark:border-gray-800">
              <p role="status" className="text-xs text-gray-600 dark:text-gray-400">
                {perubahan.length ? `${perubahan.length} peserta diubah` : "Belum ada perubahan"}
              </p>
              <Button
                size="sm"
                disabled={sibuk || !perubahan.length}
                onClick={async () => {
                  if (await simpan(p.id, perubahan)) setEdits({});
                }}
              >
                {sibuk ? "Menyimpan…" : "Simpan perubahan"}
              </Button>
            </div>
          )}
        </>
      )}
      <ConfirmDialog
        isOpen={konfirmasi}
        onClose={() => setKonfirmasi(false)}
        variant="warning"
        title="Tutup tanpa menyimpan?"
        message="Perubahan hasil dan data sertifikat yang belum disimpan akan hilang."
        confirmLabel="Buang perubahan"
        onConfirm={onClose}
      />
    </Modal>
  );
}
