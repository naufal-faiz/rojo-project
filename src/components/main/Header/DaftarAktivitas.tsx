"use client";

import Link from "next/link";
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

const baris = "space-y-1 px-3 py-2.5 wrap-break-word text-sm";
const tautan = [
  "block rounded-lg hover:bg-gray-100 focus-visible:bg-gray-100",
  "dark:hover:bg-gray-800 dark:focus-visible:bg-gray-800",
].join(" ");
const pesan = "py-2 text-sm text-gray-600 dark:text-gray-400";

function isi(row: NotifikasiAktivitas) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <p className={row.dibaca ? "font-medium" : "font-semibold"}>{judul[row.jenis]}</p>
        {!row.dibaca && (
          <span className="size-1.5 shrink-0 rounded-full bg-brand-500">
            <span className="sr-only">Belum dibaca</span>
          </span>
        )}
      </div>
      {row.nama && <p className="text-gray-600 dark:text-gray-300">{row.nama}</p>}
      {row.alasan && (
        <p className="whitespace-pre-wrap text-gray-600 dark:text-gray-400">{row.alasan}</p>
      )}
      <time dateTime={row.dibuat} className="block text-xs text-gray-500 dark:text-gray-400">
        {tanggal.format(new Date(row.dibuat))}
      </time>
      {!row.href && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Status pendaftaran sudah berubah.
        </p>
      )}
    </>
  );
}

export default function DaftarAktivitas({
  ringkas = false,
  tutup,
}: {
  ringkas?: boolean;
  tutup?: () => void;
}) {
  const { data, status } = useNotifikasiAktivitas();
  const rows = ringkas ? data.daftar.slice(0, 4) : data.daftar;
  const kelasPesan = ringkas ? `${pesan} px-3` : pesan;
  return (
    <>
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
          <li key={row.id}>
            {row.href ? (
              <Link href={row.href} prefetch={false} onClick={tutup} className={tautan}>
                <div className={baris}>{isi(row)}</div>
              </Link>
            ) : (
              <div className={baris}>{isi(row)}</div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
