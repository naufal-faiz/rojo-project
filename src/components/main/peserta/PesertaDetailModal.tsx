"use client";

import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import PesertaDetailFields from "./PesertaDetailFields";
import RiwayatPeserta from "./RiwayatPeserta";
import SinkronDrivePeserta from "./SinkronDrivePeserta";
import { usePesertaDetail } from "./usePesertaDetail";
import type { Pendaftaran } from "@/lib/mock/types";
import { useIzin } from "@/lib/context/AksesContext";

export default function Detail({
  m,
  onClose,
  perusahaan,
}: {
  m: Pendaftaran | null;
  onClose: () => void;
  perusahaan: Pendaftaran[];
}) {
  const f = usePesertaDetail(m, onClose, perusahaan);
  const kelola = useIzin("kelola_peserta");
  if (f.sesiHabis) return <SesiHabisDialog />;

  return (
    <Modal
      isOpen
      onClose={() => {
        if (!f.sibuk) onClose();
      }}
      className="max-w-[820px] p-5"
    >
      <h3 className="mb-3 pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
        {m ? `Data peserta · ${m.nik}` : "Tambah peserta"}
      </h3>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_260px]">
        <fieldset disabled={f.sibuk || !kelola}>
          <PesertaDetailFields
            f={f.f}
            setF={f.setF}
            baruMode={!m}
            perusahaan={perusahaan}
            pilihPerusahaan={f.pilihPerusahaan}
          />
        </fieldset>
        <RiwayatPeserta id={m?.id} />
      </div>
      {m && <SinkronDrivePeserta id={m.id} />}
      <div className="mt-4 flex justify-end gap-2">
        <Button size="sm" variant="outline" disabled={f.sibuk} onClick={onClose}>
          {kelola ? "Batal" : "Tutup"}
        </Button>
        {kelola && (
          <Button size="sm" disabled={f.sibuk} onClick={f.simpan}>
            Simpan
          </Button>
        )}
      </div>
    </Modal>
  );
}
