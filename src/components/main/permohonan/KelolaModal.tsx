"use client";
import React from "react";
import { Modal } from "@/components/ui/modal";
import type { Permohonan } from "@/lib/mock/types";
import { formatSesi } from "@/lib/mock/sesi";
import KelolaPesertaTable from "./KelolaPesertaTable";
import KelolaPilihPeserta from "./KelolaPilihPeserta";
import KelolaConfirms from "./KelolaConfirms";
import { useKelolaPermohonan } from "./useKelolaPermohonan";

interface KelolaProps {
  /** Permohonan yang sedang dikelola */
  p: Permohonan;
  /** Menutup modal */
  onClose: () => void;
}

/** Cangkang modal kelola permohonan: peserta terdaftar dan pemilihan dari antrean. */
const Kelola: React.FC<KelolaProps> = ({ p, onClose }) => {
  const k = useKelolaPermohonan(p);
  return (
    <Modal isOpen onClose={onClose} className="max-w-[920px] p-5">
      <h3 className="pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
        {p.training} · {p.kelas}
      </h3>
      <p className="mb-3 text-xs text-gray-500">
        {formatSesi(p.sesi)} · {p.lokasi || "-"}
      </p>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
        <KelolaPesertaTable
          peserta={k.peserta}
          ubahHasil={k.ubahHasil}
          unggah={k.unggah}
          keluarkan={k.setOut}
        />
        <KelolaPilihPeserta
          antrean={k.antrean}
          pilih={k.pilih}
          toggle={k.toggle}
          tambahkan={k.tambahkan}
        />
      </div>
      <KelolaConfirms
        out={k.out}
        tutupOut={() => k.setOut(null)}
        ganti={k.ganti}
        tutupGanti={() => k.setGanti(null)}
        konfirmasiKeluar={k.konfirmasiKeluar}
        konfirmasiGanti={k.konfirmasiGanti}
      />
    </Modal>
  );
};

export default Kelola;
