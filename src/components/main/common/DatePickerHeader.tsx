"use client";
import React from "react";
import { ChevronLeftIcon, ArrowRightIcon } from "@/icons/index";
import { MONTH_NAMES } from "./dateUtils";

interface DatePickerHeaderProps {
  /** Bulan yang sedang ditampilkan */
  viewDate: Date;
  /** Mengubah bulan yang ditampilkan */
  setViewDate: (d: Date) => void;
}

/** Navigasi kalender: bulan sebelumnya/berikutnya dan pilihan bulan/tahun. */
const DatePickerHeader: React.FC<DatePickerHeaderProps> = ({ viewDate, setViewDate }) => {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const prevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };
  const nextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };
  return (
    <div className="flex items-center justify-between mb-2">
      <button
        type="button"
        aria-label="Bulan sebelumnya"
        onClick={prevMonth}
        className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
      >
        <ChevronLeftIcon className="size-5 text-gray-500 dark:text-gray-400" />
      </button>
      <div className="flex gap-1 text-sm text-gray-800 dark:text-gray-200">
        <select
          aria-label="Bulan"
          value={month}
          onChange={(e) => setViewDate(new Date(year, Number(e.target.value), 1))}
          className="h-9 rounded-lg border border-gray-300 bg-white px-1 dark:border-gray-700 dark:bg-gray-900"
        >
          {MONTH_NAMES.map((name, index) => (
            <option key={name} value={index}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Tahun"
          value={year}
          onChange={(e) => setViewDate(new Date(Number(e.target.value), month, 1))}
          className="h-9 rounded-lg border border-gray-300 bg-white px-1 dark:border-gray-700 dark:bg-gray-900"
        >
          {Array.from(
            { length: Math.max(new Date().getFullYear() + 50, year) - Math.min(1900, year) + 1 },
            (_, i) => Math.min(1900, year) + i,
          ).map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        onClick={nextMonth}
        aria-label="Bulan berikutnya"
        className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
      >
        <ArrowRightIcon className="size-5 text-gray-500 dark:text-gray-400" />
      </button>
    </div>
  );
};

export default DatePickerHeader;
