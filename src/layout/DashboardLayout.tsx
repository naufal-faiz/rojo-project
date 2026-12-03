"use client";

import { useSidebar } from "@/lib/context/SidebarContext";
import AppHeader from "@/layout/AppHeader";
import type { IdentitasAkun } from "@/lib/data/identitasAkun";
import AppSidebar from "@/layout/AppSidebar";
import Backdrop from "@/layout/Backdrop";
import React from "react";
import { ToastProvider } from "@/lib/context/ToastContext";
import { UnduhanProvider } from "@/lib/context/UnduhanContext";
import { AksesContext } from "@/lib/context/AksesContext";
import { NotifikasiAktivitasProvider } from "@/lib/context/NotifikasiAktivitasContext";
import { izinRole, type Role } from "@/lib/data/izin";

// Kelas konten utama
const mainContentClass = [
  "flex-1 min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950",
  "transition-all duration-300 ease-in-out",
].join(" ");

export default function DashboardLayout({
  children,
  akun,
  role,
}: {
  children: React.ReactNode;
  akun: IdentitasAkun;
  role: Role | null;
}) {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();

  // Dynamic class for main content margin based on sidebar state
  const mainContentMargin = isMobileOpen
    ? "ml-0"
    : isExpanded || isHovered
      ? "lg:ml-[256px]"
      : "lg:ml-[72px]";

  const konten = (
    <div className="min-h-screen bg-gray-50 text-gray-900 xl:flex dark:bg-gray-950 dark:text-gray-100">
      <AppSidebar />
      <Backdrop />
      <div className={mainContentClass + " " + mainContentMargin}>
        <AppHeader akun={akun} />
        <main className="mx-auto w-full max-w-(--breakpoint-2xl) flex-1 p-4 md:p-5">
          {children}
        </main>
      </div>
    </div>
  );
  return (
    <AksesContext.Provider value={role}>
      <ToastProvider>
        <NotifikasiAktivitasProvider>
          {izinRole(role, "kelola_unduhan") ? <UnduhanProvider>{konten}</UnduhanProvider> : konten}
        </NotifikasiAktivitasProvider>
      </ToastProvider>
    </AksesContext.Provider>
  );
}
