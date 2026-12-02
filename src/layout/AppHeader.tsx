"use client";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import HeaderActions from "./HeaderActions";
import HeaderSearch from "./HeaderSearch";
import HeaderSidebarToggle from "./HeaderSidebarToggle";
import { ApplicationMenuIcon } from "@/icons/headerIcons";
import type { IdentitasAkun } from "@/lib/data/identitasAkun";

/** Kelas header serta dua bilah di dalamnya. */
const KELAS_HEADER = [
  "sticky top-0 flex w-full bg-white border-gray-200 z-99999",
  "dark:border-gray-800 dark:bg-gray-900 lg:border-b",
].join(" ");
const KELAS_BILAH_ATAS = [
  "flex items-center justify-between w-full gap-2 px-3 py-3 border-b border-gray-200",
  "flex-wrap dark:border-gray-800 sm:gap-4 lg:flex-nowrap lg:justify-normal lg:border-b-0 lg:px-0 lg:py-2.5",
].join(" ");
const KELAS_TOMBOL_MENU = [
  "flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg z-99999",
  "hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 lg:hidden",
].join(" ");

const AppHeader: React.FC<{ akun: IdentitasAkun }> = ({ akun }) => {
  const [isApplicationMenuOpen, setApplicationMenuOpen] = useState(false);

  const toggleApplicationMenu = () => {
    setApplicationMenuOpen(!isApplicationMenuOpen);
  };

  return (
    <header className={KELAS_HEADER}>
      <div className="flex flex-col items-center justify-between grow lg:flex-row lg:px-6">
        <div className={KELAS_BILAH_ATAS}>
          <HeaderSidebarToggle />

          <Link href="/" className="lg:hidden">
            <Image
              width={180}
              height={32}
              className="h-auto max-w-32 dark:hidden sm:max-w-full"
              src="/images/logo/logo-banner.png"
              alt="Logo"
            />
            <Image
              width={180}
              height={32}
              className="hidden h-auto max-w-32 dark:block sm:max-w-full"
              src="/images/logo/logo-banner-dark.png"
              alt="Logo"
            />
          </Link>

          <button
            type="button"
            onClick={toggleApplicationMenu}
            className={KELAS_TOMBOL_MENU}
            aria-label="Menu akun dan notifikasi"
            aria-expanded={isApplicationMenuOpen}
          >
            <ApplicationMenuIcon />
          </button>

          <HeaderSearch />
        </div>
        <HeaderActions isOpen={isApplicationMenuOpen} akun={akun} />
      </div>
    </header>
  );
};

export default AppHeader;
