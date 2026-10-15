"use client";
import Image from "next/image";
import React, { useState } from "react";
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

export default function UserDropdown() {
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
        className="flex items-center text-gray-700 dark:text-gray-400 dropdown-toggle"
      >
        <span className="mr-3 overflow-hidden rounded-full h-11 w-11">
          <Image width={40} height={40} src="/images/user/user-01.png" alt="User" />
        </span>

        <span className="block mr-1 font-medium text-theme-sm">Musharof</span>

        <ArrowDownMenuIcon className={KELAS_PANAH + (isOpen ? "rotate-180" : "")} />
      </button>

      <Dropdown isOpen={isOpen} onClose={closeDropdown} className={KELAS_PANEL}>
        <UserDropdownMenu onClose={closeDropdown} />
      </Dropdown>
    </div>
  );
}
