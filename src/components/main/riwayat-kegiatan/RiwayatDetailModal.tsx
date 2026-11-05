"use client";
import React from "react";
import { Modal } from "@/components/ui/modal";
import RiwayatPesertaTable from "./RiwayatPesertaTable";
import type { Permohonan, Pendaftaran } from "@/lib/mock/types";
import { formatSesi } from "@/lib/mock/sesi";
interface RiwayatDetailModalProps {
  /** Permohonan yang dibuka */
  p: Permohonan;
  /** Peserta pada permohonan tersebut */
  peserta: Pendaftaran[];
  /** Mengubah satu field peserta */
  update: (id: string, patch: Partial<Pendaftaran>) => void;
  /** Mengunggah/ganti scan sertifikat peserta */
  unggah: (r: Pendaftaran, f?: File) => void;
  /** Menutup modal */
  onClose: () => void;
}

/** Cangkang modal detail kegiatan: hasil peserta dan scan sertifikat. */
const RiwayatDetailModal: React.FC<RiwayatDetailModalProps> = ({
  p,
  peserta,
  update,
  unggah,
  onClose,
}) => (
  <Modal isOpen onClose={onClose} className="max-w-[940px] p-5">
    <h3 className="pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
      {p.training} · {p.kelas}
    </h3>
    <p className="mb-3 text-xs text-gray-500">
      {formatSesi(p.sesi)} · {p.lokasi || "-"}
    </p>
    <RiwayatPesertaTable peserta={peserta} update={update} unggah={unggah} />
  </Modal>
);

export default RiwayatDetailModal;
