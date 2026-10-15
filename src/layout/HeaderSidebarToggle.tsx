"use client";
import React from "react";
import { useSidebar } from "@/lib/context/SidebarContext";
import { SidebarCloseIcon, SidebarLinesIcon } from "@/icons/headerIcons";

/** Kelas tombol pengalih sidebar. */
const KELAS_TOMBOL = [
  "items-center justify-center w-10 h-10 text-gray-500 border-gray-200",
  "rounded-lg z-99999 dark:border-gray-800 lg:flex dark:text-gray-400",
  "lg:h-9 lg:w-9 lg:border",
].join(" ");

/** Tombol pengalih sidebar pada header; memilih sidebar ciut atau geser sesuai layar. */
const HeaderSidebarToggle: React.FC = () => {
  const { isMobileOpen, toggleSidebar, toggleMobileSidebar } = useSidebar();

  const handleToggle = () => {
    if (window.innerWidth >= 1024) {
      toggleSidebar();
    } else {
      toggleMobileSidebar();
    }
  };

  return (
    <button className={KELAS_TOMBOL} onClick={handleToggle} aria-label="Toggle Sidebar">
      {isMobileOpen ? <SidebarCloseIcon /> : <SidebarLinesIcon />}
    </button>
  );
};

export default HeaderSidebarToggle;
