"use client";
import React from "react";
import ThemeToggler from "@/components/common/ThemeToggler";
import NotificationDropdown from "@/components/main/Header/NotificationDropdown";
import UserDropdown from "@/components/main/Dropdown/UserDropdown";
import type { IdentitasAkun } from "@/lib/data/identitasAkun";

interface HeaderActionsProps {
  /** Menu aplikasi sedang terbuka (layar kecil) */
  isOpen: boolean;
  akun: IdentitasAkun;
}

/** Kelas panel aksi, tanpa keadaan buka/tutup. */
const KELAS_PANEL = [
  " items-center justify-between w-full gap-4 px-5 py-4 lg:flex shadow-theme-md",
  " lg:justify-end lg:px-0 lg:shadow-none",
].join("");

/** Panel kanan header: pengalih tema, notifikasi, dan menu pengguna. */
const HeaderActions: React.FC<HeaderActionsProps> = ({ isOpen, akun }) => {
  const kelas = (isOpen ? "flex" : "hidden") + KELAS_PANEL;
  return (
    <div className={kelas}>
      <div className="flex items-center gap-2 2xsm:gap-3">
        {/* <!-- Dark Mode Toggler --> */}
        <ThemeToggler />
        {/* <!-- Dark Mode Toggler --> */}

        <NotificationDropdown />
        {/* <!-- Notification Menu Area --> */}
      </div>
      {/* <!-- User Area --> */}
      <UserDropdown akun={akun} />
    </div>
  );
};

export default HeaderActions;
