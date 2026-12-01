import Button from "@/components/ui/button/Button";
import { jenisUnduhan, tugasAktif } from "@/lib/context/useToastUnduhan";
import { pesanGalat } from "@/lib/data/galat";
import type { TargetZip, TugasZip } from "@/lib/data/zipTypes";

const waktu = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

export default function NotificationItem({
  tugas,
  mulai,
  unduh,
}: {
  tugas: TugasZip;
  mulai: (target: TargetZip) => void;
  unduh: (id: string) => void;
}) {
  const status = tugas.kode ? pesanGalat[tugas.kode] : tugas.tahap;
  return (
    <li className="flex items-center justify-between gap-2 border-b border-gray-100 py-2 dark:border-gray-800">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
          {jenisUnduhan(tugas)}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {status}
          {tugasAktif(tugas) && ` · ${tugas.percent}%`}
        </p>
        <time className="text-xs text-gray-500" dateTime={tugas.dibuat}>
          {waktu.format(new Date(tugas.dibuat))}
        </time>
      </div>
      {tugas.status === "SELESAI" && (
        <Button size="sm" variant="outline" onClick={() => unduh(tugas.id)}>
          Unduh
        </Button>
      )}
      {tugas.status === "GAGAL" && (
        <Button size="sm" variant="outline" onClick={() => mulai(tugas)}>
          Coba lagi
        </Button>
      )}
    </li>
  );
}
