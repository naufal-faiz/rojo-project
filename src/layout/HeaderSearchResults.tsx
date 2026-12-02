"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { pilihanPencarian } from "./pilihanPencarian";

export default function HeaderSearchResults({
  id,
  pilihan,
  aktif,
  tutup,
}: {
  id: string;
  pilihan: ReturnType<typeof pilihanPencarian>;
  aktif: number;
  tutup: () => void;
}) {
  const baris = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    baris.current?.scrollIntoView?.({ block: "nearest" });
  }, [aktif]);

  return (
    <ul
      id={id}
      aria-label="Hasil pencarian"
      className={[
        "absolute inset-x-0 top-full z-50 mt-1 max-h-[50vh] space-y-1 overflow-y-auto",
        "rounded-lg border border-gray-200 bg-white p-1 shadow-theme-lg",
        "dark:border-gray-700 dark:bg-gray-900",
      ].join(" ")}
    >
      {pilihan.map(({ name, path }, indeks) => (
        <li key={path}>
          <Link
            href={path}
            prefetch={false}
            ref={indeks === aktif ? baris : null}
            onClick={tutup}
            aria-current={indeks === aktif ? "true" : undefined}
            className={`block break-words rounded-lg px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 ${
              indeks === aktif ? "bg-gray-100 dark:bg-gray-800" : ""
            }`}
          >
            {name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
