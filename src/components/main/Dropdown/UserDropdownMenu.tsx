"use client";
import React from "react";
import { DropdownItem } from "./DropdownItem";
import { SignOutIcon } from "@/icons/userMenuIcons";
import { signOutAction } from "@/lib/data/action/authAction";
import { userMenuItems } from "./userMenuItems";
import type { IdentitasAkun } from "@/lib/data/identitasAkun";

/** Kelas satu item menu pengguna. */
const KELAS_ITEM = [
  "flex items-center gap-3 px-3 py-2 font-medium text-gray-700 rounded-lg group",
  "text-theme-sm hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400",
  "dark:hover:bg-white/5 dark:hover:text-gray-300",
].join(" ");

/** Kelas tombol keluar. */
const KELAS_KELUAR = [
  "flex w-full items-center gap-3 px-3 py-2 mt-3 font-medium text-gray-700",
  "rounded-lg group text-theme-sm hover:bg-gray-100 hover:text-gray-700",
  "dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300",
].join(" ");

interface UserDropdownMenuProps {
  /** Menutup menu setelah item diklik */
  onClose: () => void;
  akun: IdentitasAkun;
}

/** Isi menu pengguna: identitas, tautan menu, dan tombol keluar. */
const UserDropdownMenu: React.FC<UserDropdownMenuProps> = ({ onClose, akun }) => (
  <>
    <div>
      <span className="block truncate font-medium text-gray-700 text-theme-sm dark:text-gray-400">
        {akun.nama}
      </span>
      <span className="mt-0.5 block truncate text-theme-xs text-gray-500 dark:text-gray-400">
        {akun.email}
      </span>
    </div>

    <ul className="flex flex-col gap-1 pt-4 pb-3 border-b border-gray-200 dark:border-gray-800">
      {userMenuItems.map(({ label, href, Icon }) => (
        <li key={label}>
          <DropdownItem onItemClick={onClose} tag="a" href={href} className={KELAS_ITEM}>
            <Icon />
            {label}
          </DropdownItem>
        </li>
      ))}
    </ul>
    <form action={signOutAction}>
      <button type="submit" className={KELAS_KELUAR}>
        <SignOutIcon />
        Keluar
      </button>
    </form>
  </>
);

export default UserDropdownMenu;
