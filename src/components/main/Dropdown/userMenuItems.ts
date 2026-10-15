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
  { label: "Edit profile", href: "/profile", Icon: EditProfileIcon },
  { label: "Account settings", href: "/profile", Icon: AccountSettingsIcon },
  { label: "Support", href: "/profile", Icon: SupportIcon },
];
