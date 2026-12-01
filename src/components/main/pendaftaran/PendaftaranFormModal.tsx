"use client";

import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import PendaftaranDataDiriFields from "./PendaftaranDataDiriFields";
import PendaftaranPerusahaanFields from "./PendaftaranPerusahaanFields";
import PendaftaranDokumenFields from "./PendaftaranDokumenFields";
import { usePendaftaranForm } from "./usePendaftaranForm";
import { usePendaftaranDokumen } from "./usePendaftaranDokumen";
import type { Pendaftaran } from "@/lib/mock/types";

interface FormProps {
  initial: Pendaftaran | null;
  onClose: () => void;
  perusahaan: Pendaftaran[];
}

export default function Form({ initial, onClose, perusahaan }: FormProps) {
  const form = usePendaftaranForm(initial, onClose, perusahaan);
  const { f, set } = form;
  const dok = usePendaftaranDokumen(f, form.simpanAktif);
  const sibuk = form.sibuk || dok.sibuk;
  const terima = dok.konfirmasi?.terima;

  if (form.sesiHabis || dok.sesiHabis) return <SesiHabisDialog />;

  return (
    <>
      <Modal
        isOpen={!dok.konfirmasi}
        onClose={() => {
          if (!sibuk) form.tutup();
        }}
        className="max-w-[900px] p-5"
      >
        <h3 className="mb-3 pr-10 text-base font-semibold text-gray-800 dark:text-white/90">
          {f.id ? "Edit pendaftaran" : "Daftarkan peserta"}
        </h3>
        {f.status === "DIKEMBALIKAN" && f.catatan && (
          <p className="mb-3 text-sm text-warning-700 dark:text-warning-400">
            Catatan pengembalian: {f.catatan}
          </p>
        )}
        <div className="grid grid-cols-1 gap-x-5 gap-y-2.5 lg:grid-cols-[1fr_300px]">
          <fieldset
            disabled={form.sibuk}
            className="grid grid-cols-2 content-start gap-x-3 gap-y-2.5"
          >
            <PendaftaranDataDiriFields
              f={f}
              set={set}
              cariNik={form.cariNik}
              kunciNik={!!f.id}
              ulang={form.ulang}
            />
            <PendaftaranPerusahaanFields
              f={f}
              set={set}
              isDepot={form.isDepot}
              toggleDepot={form.toggleDepot}
              ubahDepot={form.ubahDepot}
              perusahaan={perusahaan}
              pilihPerusahaan={form.pilihPerusahaan}
            />
          </fieldset>
          <PendaftaranDokumenFields
            dok={f.dok}
            pending={dok.pending}
            pilihFile={dok.pilihFile}
            konfirmasi={(jenis, setuju) => dok.setKonfirmasi({ jenis, terima: setuju })}
            sibuk={form.sibuk || dok.mutasi}
            unggah={dok.unggah}
            batalkanUnggah={dok.batalkanUnggah}
            tersimpan={!!f.id}
          />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button size="sm" variant="outline" disabled={sibuk} onClick={form.tutup}>
            {f.id ? "Tutup" : "Batal"}
          </Button>
          <Button size="sm" disabled={sibuk} onClick={form.simpan}>
            {f.id ? "Simpan data" : "Simpan dan lanjut unggah"}
          </Button>
        </div>
      </Modal>
      <ConfirmDialog
        isOpen={!!dok.konfirmasi}
        isLoading={dok.mutasi}
        variant="warning"
        onClose={() => dok.setKonfirmasi(null)}
        onConfirm={dok.putuskan}
        title={terima ? "Ganti dokumen?" : "Batalkan penggantian?"}
        confirmLabel={terima ? "Ya, ganti" : "Ya, batalkan"}
        message={
          terima
            ? "File lama dipindahkan ke arsip setelah Anda mengonfirmasi."
            : "File pengganti dipindahkan ke arsip. File lama tetap aktif."
        }
      />
    </>
  );
}
