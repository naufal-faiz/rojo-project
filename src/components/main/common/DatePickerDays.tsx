"use client";
import React from "react";
import { DAY_NAMES, formatDisplay, selBulan, toDateStr } from "./dateUtils";

interface DatePickerDaysProps {
  /** Nilai tanggal terpilih, format YYYY-MM-DD */
  value: string;
  /** Callback saat tanggal dipilih */
  onChange: (dateStr: string) => void;
  /** Menutup kalender setelah memilih */
  onClose: () => void;
  /** Bulan yang sedang ditampilkan */
  viewDate: Date;
}

/** Nama hari dan grid tanggal satu bulan. */
const DatePickerDays: React.FC<DatePickerDaysProps> = ({ value, onChange, onClose, viewDate }) => {
  const cells = selBulan(viewDate.getFullYear(), viewDate.getMonth());
  const handleSelect = (date: Date) => {
    onChange(toDateStr(date));
    onClose();
  };
  return (
    <>
      <div className="grid grid-cols-7 gap-1 mb-1">
        {DAY_NAMES.map((day) => (
          <span
            key={day}
            className="text-center text-xs font-medium text-gray-400 dark:text-gray-500 py-1"
          >
            {day}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, i) =>
          date === null ? (
            <span key={`empty-${i}`} />
          ) : (
            <button
              key={date.toISOString()}
              type="button"
              onClick={() => handleSelect(date)}
              aria-label={formatDisplay(toDateStr(date))}
              aria-pressed={value === toDateStr(date)}
              className={`py-1.5 text-sm rounded-lg transition-colors ${
                value === toDateStr(date)
                  ? "bg-brand-500 text-white"
                  : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              {date.getDate()}
            </button>
          ),
        )}
      </div>
    </>
  );
};

export default DatePickerDays;
