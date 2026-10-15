"use client";
import React, { useEffect, useRef } from "react";
import { HeaderSearchIcon } from "@/icons/headerIcons";

/** Kelas kolom pencarian header. */
const KELAS_INPUT = [
  "dark:bg-dark-900 h-9 w-full rounded-lg border border-gray-200 bg-transparent py-2.5",
  "pl-10 pr-14 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400",
  "focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10",
  "dark:border-gray-800 dark:bg-gray-900 dark:bg-white/[0.03] dark:text-white/90",
  "dark:placeholder:text-white/30 dark:focus:border-brand-800 xl:w-[360px]",
].join(" ");

/** Kelas tombol pintasan ⌘K. */
const KELAS_PINTASAN = [
  "absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center gap-0.5",
  "rounded-lg border border-gray-200 bg-gray-50 px-[7px] py-[4.5px] text-xs",
  "-tracking-[0.2px] text-gray-500 dark:border-gray-800 dark:bg-white/[0.03]",
  "dark:text-gray-400",
].join(" ");

/** Kolom pencarian header; Ctrl/⌘+K memfokuskan input. */
const HeaderSearch: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="hidden lg:block">
      <form>
        <div className="relative">
          <span className="absolute -translate-y-1/2 left-4 top-1/2 pointer-events-none">
            <HeaderSearchIcon className="fill-gray-500 dark:fill-gray-400" />
          </span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search or type command..."
            className={KELAS_INPUT}
          />

          <button className={KELAS_PINTASAN}>
            <span> ⌘ </span>
            <span> K </span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default HeaderSearch;
