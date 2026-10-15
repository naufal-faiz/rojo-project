"use client";
import React from "react";
import { createPortal } from "react-dom";
import Button from "@/components/ui/button/Button";
import DatePickerDays from "./DatePickerDays";
import DatePickerHeader from "./DatePickerHeader";

/** Kelas kotak dialog kalender. */
const KELAS_DIALOG = [
  "w-80 max-h-[90vh] overflow-y-auto rounded-xl border border-gray-200",
  "bg-white p-4 shadow-lg dark:border-gray-700 dark:bg-gray-900",
].join(" ");

interface DatePickerCalendarProps {
  /** Nilai tanggal terpilih, format YYYY-MM-DD */
  value: string;
  /** Callback saat tanggal dipilih */
  onChange: (dateStr: string) => void;
  /** Menutup kalender */
  onClose: () => void;
  /** Bulan yang sedang ditampilkan */
  viewDate: Date;
  /** Mengubah bulan yang ditampilkan */
  setViewDate: (d: Date) => void;
  /** Ref dialog untuk penanganan fokus */
  dialogRef: React.RefObject<HTMLDivElement | null>;
  /** Menutup saat area gelap diklik */
  onBackdropClick: (e: React.MouseEvent<HTMLDivElement>) => void;
  /** Escape/Tab di dalam dialog */
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}

/**
 * Kalender popup: navigasi bulan, grid tanggal, tombol kosongkan dan tutup.
 * Dirender sebagai portal ke body agar tidak terpotong modal.
 */
const DatePickerCalendar: React.FC<DatePickerCalendarProps> = ({
  value,
  onChange,
  onClose,
  viewDate,
  setViewDate,
  dialogRef,
  onBackdropClick,
  onKeyDown,
}) =>
  createPortal(
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center bg-gray-900/40 p-4"
      onClick={onBackdropClick}
      onKeyDown={onKeyDown}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Pilih tanggal"
        className={KELAS_DIALOG}
      >
        <DatePickerHeader viewDate={viewDate} setViewDate={setViewDate} />
        <DatePickerDays value={value} onChange={onChange} onClose={onClose} viewDate={viewDate} />
        <div className="mt-3 flex justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              onChange("");
              onClose();
            }}
          >
            Kosongkan
          </Button>
          <Button size="sm" variant="outline" onClick={onClose}>
            Tutup
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );

export default DatePickerCalendar;
