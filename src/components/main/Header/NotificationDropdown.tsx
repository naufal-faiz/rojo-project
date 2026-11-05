"use client";

import Link from "next/link";
import { useState } from "react";
import { Dropdown } from "../Dropdown";
import NotificationItem from "./NotificationItem";
import { notificationData } from "./notificationData";
import { BellNotificationIcon, CloseNotificationIcon } from "@/icons/notificationIcons";

// Kelas tombol notifikasi
const notifButtonClass = [
  "relative dropdown-toggle flex items-center justify-center text-gray-500 transition-colors",
  "bg-white border border-gray-200 rounded-full hover:text-gray-700 h-11 w-11 hover:bg-gray-100",
  "dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800",
  "dark:hover:text-white",
].join(" ");

// Kelas panel dropdown notifikasi
const notifPanelClass = [
  "fixed left-1/2 -translate-x-1/2 top-16 z-99999 flex h-[480px]",
  "max-h-[calc(100vh-80px)] w-[calc(100vw-32px)] max-w-[361px] flex-col rounded-2xl border",
  "border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-900",
  "sm:absolute sm:top-full sm:left-auto sm:right-0 sm:translate-x-0 sm:mt-[17px]",
  "sm:w-[361px] sm:h-[480px]",
].join(" ");

// Kelas lencana jumlah notifikasi
const notifBadgeClass = [
  "rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-600",
  "dark:bg-brand-500/15 dark:text-brand-400",
].join(" ");

// Kelas tautan lihat semua notifikasi
const notifFooterClass = [
  "block px-4 py-2.5 mt-3 text-xs font-semibold text-center text-gray-700 bg-gray-50",
  "border border-gray-200 rounded-xl hover:bg-gray-100 dark:border-gray-800",
  "dark:bg-gray-800/60 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors",
].join(" ");

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifying, setNotifying] = useState(true);

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  const handleClick = () => {
    toggleDropdown();
    setNotifying(false);
  };

  return (
    <div className="relative">
      <button className={notifButtonClass} onClick={handleClick} aria-label="Notifikasi">
        <span
          className={`absolute right-0 top-0.5 z-10 h-2.5 w-2.5 rounded-full bg-brand-500 ${
            !notifying ? "hidden" : "flex"
          }`}
        >
          <span className="absolute inline-flex w-full h-full bg-brand-500 rounded-full opacity-75 animate-ping"></span>
        </span>
        <BellNotificationIcon />
      </button>

      <Dropdown isOpen={isOpen} onClose={closeDropdown} className={notifPanelClass}>
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <h5 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Notifikasi</h5>
            <span className={notifBadgeClass}>{notificationData.length} Baru</span>
          </div>
          <button
            onClick={closeDropdown}
            className="text-gray-500 transition-colors dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            aria-label="Tutup notifikasi"
          >
            <CloseNotificationIcon />
          </button>
        </div>

        <ul className="flex flex-col h-auto overflow-y-auto custom-scrollbar grow">
          {notificationData.map((item) => (
            <NotificationItem key={item.id} notification={item} closeDropdown={closeDropdown} />
          ))}
        </ul>

        <Link href="/admin" onClick={closeDropdown} className={notifFooterClass}>
          Lihat Semua Notifikasi
        </Link>
      </Dropdown>
    </div>
  );
}
