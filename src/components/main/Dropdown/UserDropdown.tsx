"use client";
import React, { useState } from "react";
import type { IdentitasAkun } from "@/lib/data/identitasAkun";
import { Dropdown } from ".";
import UserDropdownMenu from "./UserDropdownMenu";
import { ArrowDownMenuIcon } from "@/icons/userMenuIcons";

/** Kelas panel dropdown pengguna. */
const KELAS_PANEL = [
  "absolute right-0 mt-[17px] flex w-[260px] flex-col rounded-2xl border",
  "border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark",
].join(" ");

/** Kelas panah bawah; spasi di akhir menyambung kelas keadaan terbuka. */
const KELAS_PANAH = "stroke-gray-500 dark:stroke-gray-400 transition-transform duration-200 ";

export default function UserDropdown({ akun }: { akun: IdentitasAkun }) {
  const [isOpen, setIsOpen] = useState(false);

  function toggleDropdown(e: React.MouseEvent<HTMLButtonElement, MouseEvent>) {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  }

  function closeDropdown() {
    setIsOpen(false);
  }
  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        type="button"
        aria-label="Menu akun"
        aria-expanded={isOpen}
        className="flex items-center text-gray-700 dark:text-gray-400 dropdown-toggle"
      >
        <span
          aria-hidden="true"
          className="mr-2 grid size-9 place-items-center rounded-full bg-gray-100 font-semibold dark:bg-gray-800"
        >
          {akun.inisial}
        </span>

        <span className="mr-1 max-w-28 truncate font-medium text-theme-sm">{akun.nama}</span>

        <ArrowDownMenuIcon className={KELAS_PANAH + (isOpen ? "rotate-180" : "")} />
      </button>

      <Dropdown isOpen={isOpen} onClose={closeDropdown} className={KELAS_PANEL}>
        <UserDropdownMenu akun={akun} onClose={closeDropdown} />
      </Dropdown>
    </div>
  );
}
