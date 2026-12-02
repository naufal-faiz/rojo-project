"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { HeaderSearchIcon } from "@/icons/headerIcons";
import HeaderSearchResults from "./HeaderSearchResults";
import { pilihanPencarian } from "./pilihanPencarian";

const kelas = [
  "h-9 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm",
  "text-gray-800 placeholder:text-gray-500 focus:border-brand-500 focus:outline-none",
  "dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 lg:pr-24",
].join(" ");

export default function HeaderSearch() {
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const [kata, setKata] = useState("");
  const [aktif, setAktif] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const pilihan = pilihanPencarian(kata);
  const tutup = () => setBuka(false);

  useEffect(() => {
    function pintasan(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      input.current?.focus();
      setBuka(true);
    }
    document.addEventListener("keydown", pintasan);
    return () => document.removeEventListener("keydown", pintasan);
  }, []);

  return (
    <div
      className="relative order-last w-full min-w-0 lg:order-none lg:max-w-sm"
      onBlur={(e) => {
        if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) {
          tutup();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          input.current?.focus();
          tutup();
        }
      }}
    >
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const target = pilihan[aktif];
          if (!target) return;
          tutup();
          router.push(target.path);
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center"
        >
          <HeaderSearchIcon className="size-4 fill-gray-500" />
        </span>
        <input
          ref={input}
          type="search"
          placeholder="Cari halaman atau data"
          aria-label="Cari halaman atau data"
          className={kelas}
          value={kata}
          maxLength={100}
          aria-controls={buka ? id : undefined}
          onFocus={() => setBuka(true)}
          onChange={(e) => {
            setKata(e.target.value);
            setAktif(0);
            setBuka(true);
          }}
          onKeyDown={(e) => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            if (!buka) {
              setBuka(true);
              return;
            }
            const arah = e.key === "ArrowDown" ? 1 : -1;
            setAktif((i) => Math.max(0, Math.min(pilihan.length - 1, i + arah)));
          }}
        />
        <kbd className="absolute right-3 top-2 hidden rounded border px-1 text-xs dark:border-gray-700 lg:block">
          Ctrl / ⌘ K
        </kbd>
      </form>
      {buka && <HeaderSearchResults id={id} pilihan={pilihan} aktif={aktif} tutup={tutup} />}
    </div>
  );
}
