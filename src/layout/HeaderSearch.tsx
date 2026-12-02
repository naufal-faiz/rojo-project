"use client";

import { useEffect, useId, useRef, useState } from "react";
import HeaderSearchResults from "./HeaderSearchResults";
import { useRouter } from "next/navigation";
import { HeaderSearchIcon } from "@/icons/headerIcons";
import { Modal } from "@/components/ui/modal";
import { pilihanPencarian } from "./pilihanPencarian";

const trigger = [
  "inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 px-2 text-sm",
  "text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
  "lg:min-w-64 lg:justify-between lg:px-3",
].join(" ");

export default function HeaderSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [kata, setKata] = useState("");
  const [aktif, setAktif] = useState(0);
  const tombol = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const pilihan = pilihanPencarian(kata);
  const tutup = () => {
    setOpen(false);
    tombol.current?.focus();
  };

  useEffect(() => {
    function pintasan(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      setOpen(true);
      input.current?.focus();
    }
    document.addEventListener("keydown", pintasan);
    return () => document.removeEventListener("keydown", pintasan);
  }, []);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  return (
    <>
      <button
        ref={tombol}
        type="button"
        className={trigger}
        aria-label="Cari halaman atau data"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <HeaderSearchIcon className="size-4 fill-current" />
        <span className="hidden flex-1 text-left lg:block">Cari halaman atau data</span>
        <kbd className="hidden rounded border border-gray-200 px-1 text-xs dark:border-gray-700 lg:block">
          Ctrl / ⌘ K
        </kbd>
      </button>
      <Modal isOpen={open} onClose={tutup} showCloseButton={false} className="mx-3 max-w-lg p-4">
        <section role="dialog" aria-modal="true" aria-labelledby={id}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const target = pilihan[aktif];
              if (!target) return;
              tutup();
              router.push(target.path);
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <label id={id} htmlFor={`${id}-input`} className="text-sm font-medium">
                Cari halaman atau data
              </label>
              <button
                type="button"
                onClick={tutup}
                className="rounded px-2 py-1 text-sm hover:underline"
              >
                Tutup
              </button>
            </div>
            <input
              ref={input}
              id={`${id}-input`}
              value={kata}
              maxLength={100}
              placeholder="Contoh: peserta"
              onChange={(e) => {
                setKata(e.target.value);
                setAktif(0);
              }}
              onKeyDown={(e) => {
                if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                e.preventDefault();
                const arah = e.key === "ArrowDown" ? 1 : -1;
                setAktif((posisi) => Math.max(0, Math.min(pilihan.length - 1, posisi + arah)));
              }}
              className="mt-2 h-9 w-full rounded-lg border px-3 text-sm dark:border-gray-700"
            />
          </form>
          <HeaderSearchResults pilihan={pilihan} aktif={aktif} tutup={tutup} />
        </section>
      </Modal>
    </>
  );
}
