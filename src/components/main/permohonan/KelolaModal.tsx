"use client";

import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import type { Permohonan } from "@/lib/mock/types";
import type { PesertaPermohonan } from "@/lib/data/bacaPesertaPermohonan";
import { formatSesi } from "@/lib/mock/sesi";
import KelolaPesertaTable from "./KelolaPesertaTable";
import KelolaPilihPeserta from "./KelolaPilihPeserta";
import { useKelolaPermohonan } from "./useKelolaPermohonan";

export default function Kelola({
  p,
  detail,
  onClose,
  onEdit,
}: {
  p: Permohonan;
  detail: PesertaPermohonan;
  onClose: () => void;
  onEdit?: () => void;
}) {
  const k = useKelolaPermohonan(p.id);
  const batal = p.status === "DIBATALKAN";
  if (k.sesiHabis) return <SesiHabisDialog />;
  return (
    <>
      <Modal
        isOpen={!k.out}
        onClose={() => {
          if (!k.sibuk) onClose();
        }}
        className="max-w-[920px] p-5"
      >
        <h3 className="pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
          {p.training} · {p.kelas}
        </h3>
        <p className="text-xs text-gray-500">
          {formatSesi(p.sesi)} · {p.lokasi || "-"}
        </p>
        {p.catatan && <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{p.catatan}</p>}
        {batal ? (
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            Permohonan dibatalkan. Peserta sudah dikembalikan ke antrean.
          </p>
        ) : (
          <>
            <div className={onEdit ? "mt-3 grid gap-4 lg:grid-cols-[1fr_280px]" : "mt-3"}>
              <KelolaPesertaTable
                peserta={detail.peserta}
                keluarkan={onEdit ? k.setOut : undefined}
                sibuk={k.sibuk}
              />
              {onEdit && (
                <KelolaPilihPeserta
                  antrean={detail.antrean}
                  pilih={k.pilih}
                  toggle={k.toggle}
                  tambahkan={k.tambahkan}
                  sibuk={k.sibuk}
                />
              )}
            </div>
            {onEdit && (
              <div className="mt-3 flex justify-end">
                <Button size="sm" variant="outline" disabled={k.sibuk} onClick={onEdit}>
                  Edit permohonan
                </Button>
              </div>
            )}
          </>
        )}
      </Modal>
      <ConfirmDialog
        isOpen={!!k.out}
        onClose={() => k.setOut(null)}
        variant="warning"
        title="Keluarkan peserta?"
        message={`${k.out?.nama ?? "Peserta"} akan kembali ke antrean.`}
        confirmLabel="Ya, keluarkan"
        onConfirm={k.konfirmasiKeluar}
        isLoading={k.sibuk}
      />
    </>
  );
}
