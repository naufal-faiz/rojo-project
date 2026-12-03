"use client";

import Link from "next/link";
import Button from "@/components/ui/button/Button";
import { useNotifikasiAktivitas } from "@/lib/context/NotifikasiAktivitasContext";
import { pesanGalat } from "@/lib/data/galat";
import type { NotifikasiAktivitas } from "@/lib/data/notifikasiAktivitasTypes";

const judul: Record<NotifikasiAktivitas["jenis"], string> = {
  MASUK_ANTREAN: "Pendaftaran masuk antrean",
  DIKEMBALIKAN: "Pendaftaran dikembalikan",
  DIKIRIM_ULANG: "Pendaftaran dikirim ulang",
};
const tanggal = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

const barisRingkas = [
  "space-y-1 rounded-lg px-3 py-2.5 wrap-break-word text-sm",
  "hover:bg-gray-100 focus-within:bg-gray-100",
  "dark:hover:bg-gray-800 dark:focus-within:bg-gray-800",
].join(" ");
const pesan = "py-2 text-sm text-gray-600 dark:text-gray-400";

export default function DaftarAktivitas({
  ringkas = false,
  tutup,
}: {
  ringkas?: boolean;
  tutup?: () => void;
}) {
  const { data, status, sibuk, tandai } = useNotifikasiAktivitas();
  const rows = ringkas ? data.daftar.slice(0, 4) : data.daftar;
  const kelasPesan = ringkas ? `${pesan} px-3` : pesan;
  return (
    <>
      {!ringkas && data.belumDibaca > 0 && (
        <Button size="sm" variant="outline" disabled={sibuk} onClick={() => void tandai()}>
          Tandai semua dibaca
        </Button>
      )}
      {status === "gagal" && (
        <p role="status" className={kelasPesan}>
          {pesanGalat.NOTIFIKASI_GAGAL_DIMUAT}
        </p>
      )}
      {!rows.length && status !== "gagal" && (
        <p role="status" className={kelasPesan}>
          {status === "memuat" ? "Memuat notifikasi…" : "Belum ada notifikasi aktivitas."}
        </p>
      )}
      <ul className={ringkas ? "space-y-1" : "divide-y divide-gray-200 dark:divide-gray-800"}>
        {rows.map((row) => (
          <li
            key={row.id}
            className={ringkas ? barisRingkas : "space-y-1 break-words py-2 text-sm"}
          >
            <div className="flex flex-wrap items-center gap-2">
              <p className={row.dibaca ? "font-medium" : "font-semibold"}>{judul[row.jenis]}</p>
              {ringkas && !row.dibaca && (
                <span className="size-1.5 shrink-0 rounded-full bg-brand-500">
                  <span className="sr-only">Belum dibaca</span>
                </span>
              )}
              {!ringkas && !row.dibaca && (
                <span className="text-xs text-blue-700 dark:text-blue-300">Belum dibaca</span>
              )}
            </div>
            {row.nama && (
              <p className={ringkas ? "text-gray-600 dark:text-gray-300" : undefined}>{row.nama}</p>
            )}
            {row.alasan && (
              <p className="whitespace-pre-wrap text-gray-600 dark:text-gray-400">{row.alasan}</p>
            )}
            <time dateTime={row.dibuat} className="block text-xs text-gray-500 dark:text-gray-400">
              {tanggal.format(new Date(row.dibuat))}
            </time>
            <div className="flex flex-wrap items-center gap-3">
              {row.href ? (
                <Link
                  href={row.href}
                  prefetch={false}
                  onClick={tutup}
                  className="text-xs font-medium text-blue-700 hover:underline dark:text-blue-300"
                >
                  {row.jenis === "DIKEMBALIKAN" ? "Buka pendaftaran" : "Buka antrean"}
                </Link>
              ) : (
                <span className="text-xs text-gray-500">Status pendaftaran sudah berubah.</span>
              )}
              {!row.dibaca && (
                <button
                  type="button"
                  disabled={sibuk}
                  onClick={() => void tandai(row.id)}
                  className="text-xs text-gray-600 hover:underline disabled:opacity-50 dark:text-gray-400"
                >
                  Tandai dibaca
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
