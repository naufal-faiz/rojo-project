"use client";

import { useState } from "react";
import Link from "next/link";
import { Dropdown } from "../Dropdown";
import DaftarAktivitas from "./DaftarAktivitas";
import RingkasUnduhan from "./RingkasUnduhan";
import { BellNotificationIcon, CloseNotificationIcon } from "@/icons/notificationIcons";
import { useUnduhan } from "@/lib/context/UnduhanContext";
import { tugasAktif } from "@/lib/context/useToastUnduhan";
import { useIzin } from "@/lib/context/AksesContext";
import { useNotifikasiAktivitas } from "@/lib/context/NotifikasiAktivitasContext";

const tombol = [
  "relative dropdown-toggle flex size-11 items-center justify-center rounded-full",
  "border border-gray-200 bg-white text-gray-500 hover:bg-gray-100",
  "dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800",
].join(" ");

const panel = [
  "fixed left-1/2 top-16 z-99999 flex max-h-[min(480px,calc(100vh-80px))] -translate-x-1/2",
  "w-[calc(100vw-32px)] max-w-[361px] flex-col rounded-2xl border border-gray-200 bg-white p-3",
  "shadow-theme-lg dark:border-gray-800 dark:bg-gray-900",
  "sm:absolute sm:top-full sm:right-0 sm:left-auto sm:mt-[17px] sm:translate-x-0",
].join(" ");

export default function NotificationDropdown() {
  const bolehUnduh = useIzin("kelola_unduhan");
  const [isOpen, setIsOpen] = useState(false);
  const { daftar } = useUnduhan();
  const {
    data: { belumDibaca },
  } = useNotifikasiAktivitas();
  const zipAktif = daftar.some(tugasAktif);
  const tutup = () => setIsOpen(false);
  return (
    <div className="relative">
      <button
        className={tombol}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={belumDibaca ? `Notifikasi, ${belumDibaca} belum dibaca` : "Notifikasi"}
        aria-expanded={isOpen}
      >
        {belumDibaca > 0 && (
          <span className="absolute -top-1 -right-1 rounded-full bg-brand-500 px-1.5 text-xs text-white">
            {belumDibaca > 99 ? "99+" : belumDibaca}
          </span>
        )}
        {zipAktif && (
          <span className="absolute bottom-0.5 left-0 size-2.5 rounded-full bg-blue-500">
            <span className="sr-only">ZIP sedang diproses</span>
          </span>
        )}
        <BellNotificationIcon />
      </button>
      <Dropdown isOpen={isOpen} onClose={tutup} className={panel}>
        <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
          <h5 className="text-base font-semibold text-gray-800 dark:text-gray-100">Notifikasi</h5>
          <button
            onClick={tutup}
            className="text-gray-500 dark:text-gray-400"
            aria-label="Tutup notifikasi"
          >
            <CloseNotificationIcon />
          </button>
        </div>
        <div className="custom-scrollbar grow overflow-y-auto">
          <DaftarAktivitas ringkas tutup={tutup} />
          {bolehUnduh && <RingkasUnduhan />}
        </div>
        <Link
          href="/notifikasi"
          onClick={tutup}
          className="mt-2 py-2 text-center text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
        >
          Buka notifikasi
        </Link>
      </Dropdown>
    </div>
  );
}
