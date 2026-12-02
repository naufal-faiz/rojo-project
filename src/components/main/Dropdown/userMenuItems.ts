import React from "react";
import { AccountSettingsIcon, EditProfileIcon, SupportIcon } from "@/icons/userMenuIcons";

/** Satu item menu pengguna. */
export type UserMenuItem = {
  /** Teks menu */
  label: string;
  /** Tujuan tautan */
  href: string;
  /** Ikon menu */
  Icon: React.FC;
};

/** Item menu pengguna selain tombol keluar. */
export const userMenuItems: UserMenuItem[] = [
  { label: "Profil saya", href: "/profil", Icon: EditProfileIcon },
  { label: "Pengaturan akun", href: "/akun", Icon: AccountSettingsIcon },
  { label: "Bantuan", href: "/bantuan", Icon: SupportIcon },
];
