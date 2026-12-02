"use client";

import { Modal } from "@/components/ui/modal";
import type { PesertaRiwayat } from "@/lib/data/bacaRiwayat";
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
  simpan: (id: string, form: FormData) => void;
  sibuk: string | null;
  onClose: () => void;
}) {
  return (
    <Modal isOpen onClose={onClose} className="max-w-[940px] p-5">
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
        <RiwayatPesertaTable
          peserta={peserta}
          skp={p.sertifikasi === "KEMNAKER"}
          simpan={simpan}
          sibuk={sibuk}
        />
      )}
    </Modal>
  );
}
