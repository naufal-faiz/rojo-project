"use client";

import Link from "next/link";
import { useState } from "react";
import { Dropdown } from "../Dropdown";
import NotificationItem from "./NotificationItem";
import { notificationData } from "./notificationData";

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
        <svg
          className="fill-current"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d={
              "M10.75 2.29248C10.75 1.87827 10.4143 1.54248 10 1.54248C9.58583 1.54248 " +
              "9.25004 1.87827 9.25004 2.29248V2.83613C6.08266 3.20733 3.62504 5.9004 " +
              "3.62504 9.16748V14.4591H3.33337C2.91916 14.4591 2.58337 14.7949 2.58337 " +
              "15.2091C2.58337 15.6234 2.91916 15.9591 3.33337 " +
              "15.9591H4.37504H15.625H16.6667C17.0809 15.9591 17.4167 15.6234 17.4167 " +
              "15.2091C17.4167 14.7949 17.0809 14.4591 16.6667 " +
              "14.4591H16.375V9.16748C16.375 5.9004 13.9174 3.20733 10.75 " +
              "2.83613V2.29248ZM14.875 14.4591V9.16748C14.875 6.47509 12.6924 4.29248 10 " +
              "4.29248C7.30765 4.29248 5.12504 6.47509 5.12504 " +
              "9.16748V14.4591H14.875ZM8.00004 17.7085C8.00004 18.1228 8.33583 18.4585 " +
              "8.75004 18.4585H11.25C11.6643 18.4585 12 18.1228 12 17.7085C12 17.2943 " +
              "11.6643 16.9585 11.25 16.9585H8.75004C8.33583 16.9585 8.00004 17.2943 " +
              "8.00004 17.7085Z"
            }
            fill="currentColor"
          />
        </svg>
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
            <svg
              className="fill-current"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d={
                  "M6.21967 7.28131C5.92678 6.98841 5.92678 6.51354 6.21967 6.22065C6.51256 " +
                  "5.92775 6.98744 5.92775 7.28033 6.22065L11.999 10.9393L16.7176 " +
                  "6.22078C17.0105 5.92789 17.4854 5.92788 17.7782 6.22078C18.0711 6.51367 " +
                  "18.0711 6.98855 17.7782 7.28144L13.0597 12L17.7782 16.7186C18.0711 17.0115 " +
                  "18.0711 17.4863 17.7782 17.7792C17.4854 18.0721 17.0105 18.0721 16.7176 " +
                  "17.7792L11.999 13.0607L7.28033 17.7794C6.98744 18.0722 6.51256 18.0722 " +
                  "6.21967 17.7794C5.92678 17.4865 5.92678 17.0116 6.21967 16.7187L10.9384 " +
                  "12L6.21967 7.28131Z"
                }
                fill="currentColor"
              />
            </svg>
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
