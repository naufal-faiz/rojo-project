"use client";
import { useIzin } from "@/lib/context/AksesContext";

import DataTable from "@/components/main/common/DataTable";
import PageHeader from "@/components/main/common/PageHeader";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import type { DaftarPermohonan } from "@/lib/data/bacaPermohonan";
import type { PesertaRiwayat } from "@/lib/data/bacaRiwayat";
import type { Permohonan } from "@/lib/mock/types";
import RiwayatDetailModal from "./RiwayatDetailModal";
import { riwayatColumns } from "./RiwayatColumns";
import { useRiwayat } from "./useRiwayat";

export default function RiwayatView({
  daftar,
  peserta,
}: {
  daftar: DaftarPermohonan;
  peserta: PesertaRiwayat[];
}) {
  const kelola = useIzin("kelola_permohonan");
  const h = useRiwayat(daftar);
  const dari = (id: string) => peserta.filter((r) => r.pelaksanaanId === id);
  const lulus = (id: string) => dari(id).filter((r) => r.hasil === "LULUS");
  const p =
    daftar.rows.find(({ id }) => id === h.idAktif) ??
    (daftar.aktif?.id === h.idAktif ? daftar.aktif : null);

  return (
    <>
      <PageHeader
        title="Riwayat Kegiatan"
        description="Hasil dan sertifikat kegiatan selesai serta ringkasan kegiatan batal"
      />
      <DataTable<Permohonan>
        data={daftar.rows}
        totalItems={daftar.totalItems}
        totalPages={daftar.totalPages}
        currentPage={daftar.page}
        onPageChange={h.setPage}
        onSearch={h.onSearch}
        searchPlaceholder="Cari pelatihan, kelas, nomor..."
        columns={riwayatColumns({
          jumlahPeserta: (id) => dari(id).length,
          jumlahLulus: (id) => lulus(id).length,
          jumlahScan: (id) => dari(id).filter((r) => r.scan).length,
          onDetail: (x) => h.setAktif(x.id),
        })}
      />
      {p && (
        <RiwayatDetailModal
          key={p.id}
          p={p}
          peserta={dari(p.id)}
          simpan={kelola ? h.simpan : undefined}
          sibuk={h.sibuk}
          onClose={() => h.setAktif()}
        />
      )}
      {h.sesiHabis && <SesiHabisDialog />}
    </>
  );
}
