"use client";
import React from "react";
import { Calendar } from "@/icons/index";
import DatePickerCalendar from "./DatePickerCalendar";
import { formatDisplay } from "./dateUtils";
import { useDatePicker } from "./useDatePicker";

interface DatePickerInputProps {
  /** Nilai tanggal format YYYY-MM-DD */
  value: string;
  /** Callback saat tanggal dipilih, format YYYY-MM-DD */
  onChange: (dateStr: string) => void;
  /** Placeholder input */
  placeholder?: string;
  /** Class tambahan */
  className?: string;
  /** Disabled state */
  disabled?: boolean;
}

/** Kelas tombol pemicu kalender; spasi di akhir menyambung kelas keadaan. */
const KELAS_TOMBOL =
  [
    "h-9 w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5",
    "text-sm shadow-theme-xs focus:outline-hidden focus:ring-3 bg-transparent text-gray-800",
    "border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:bg-gray-900",
    "dark:text-white/90 dark:border-gray-700 dark:focus:border-brand-800",
  ].join(" ") + " ";

const DatePickerInput: React.FC<DatePickerInputProps> = ({
  value,
  onChange,
  placeholder = "Pilih tanggal",
  className = "",
  disabled = false,
}) => {
  const {
    open,
    setOpen,
    viewDate,
    setViewDate,
    containerRef,
    dialogRef,
    onBackdropClick,
    onKeyDown,
  } = useDatePicker(value);
  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => !disabled && setOpen((prev) => !prev)}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={KELAS_TOMBOL + (disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer")}
      >
        <span className={value ? "" : "text-gray-400 dark:text-gray-500"}>
          {value ? formatDisplay(value) : placeholder}
        </span>
        <Calendar className="size-5 text-gray-500 dark:text-gray-400 shrink-0" />
      </button>

      {open && (
        <DatePickerCalendar
          value={value}
          onChange={onChange}
          onClose={() => setOpen(false)}
          viewDate={viewDate}
          setViewDate={setViewDate}
          dialogRef={dialogRef}
          onBackdropClick={onBackdropClick}
          onKeyDown={onKeyDown}
        />
      )}
    </div>
  );
};

export default DatePickerInput;
