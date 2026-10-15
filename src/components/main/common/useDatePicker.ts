"use client";
import { useEffect, useRef, useState } from "react";

/** State dan interaksi kalender: buka/tutup, bulan tampil, fokus, dan klik luar. */
export function useDatePicker(value: string) {
  const [open, setOpen] = useState(false);
  const [prevValue, setPrevValue] = useState(value);
  const [viewDate, setViewDate] = useState(() => {
    if (value) {
      const [y, m] = value.split("-").map(Number);
      return new Date(y, (m ?? 1) - 1, 1);
    }
    return new Date();
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    return () => trigger?.focus();
  }, [open]);

  // Sinkronkan bulan yang ditampilkan saat nilai berubah dari luar
  if (value !== prevValue) {
    setPrevValue(value);
    if (value) {
      const [y, m] = value.split("-").map(Number);
      setViewDate(new Date(y, (m ?? 1) - 1, 1));
    }
  }

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        !dialogRef.current?.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const onBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.target === e.currentTarget) setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
    if (e.key === "Tab") {
      const elements = dialogRef.current?.querySelectorAll<HTMLElement>("button, select");
      const first = elements?.[0];
      const last = elements?.[elements.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  };

  return {
    open,
    setOpen,
    viewDate,
    setViewDate,
    containerRef,
    dialogRef,
    onBackdropClick,
    onKeyDown,
  };
}
