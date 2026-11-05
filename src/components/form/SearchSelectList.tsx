"use client";
import React from "react";

/** Satu opsi pencarian. */
export type SearchOption = { value: string; label: string; description?: string };

// Kelas daftar dan item opsi pencarian
const searchListClass = [
  "absolute z-30 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-gray-200",
  "bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-900",
].join(" ");

const searchOptionClass = [
  "w-full px-3 py-2 text-left text-sm text-gray-800 hover:bg-gray-50",
  "dark:text-white/90 dark:hover:bg-white/5",
].join(" ");

interface SearchSelectListProps {
  /** id daftar, dipakai aria-controls */
  id: string;
  /** Opsi yang lolos filter */
  options: SearchOption[];
  /** Nilai terpilih saat ini */
  value: string;
  /** Indeks opsi yang disorot keyboard */
  active: number;
  /** Memilih satu opsi */
  onChoose: (o: SearchOption) => void;
  /** Boleh mengetik nilai baru di luar daftar */
  allowCustom: boolean;
}

/** Daftar opsi pencarian beserta keadaan kosong. */
const SearchSelectList: React.FC<SearchSelectListProps> = ({
  id,
  options,
  value,
  active,
  onChoose,
  allowCustom,
}) => (
  <ul id={id} role="listbox" className={searchListClass}>
    {options.map((o, i) => (
      <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={o.value === value}>
        <button
          type="button"
          tabIndex={-1}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onChoose(o)}
          className={searchOptionClass + " " + (active === i ? "bg-gray-100 dark:bg-gray-800" : "")}
        >
          <span className="block">{o.label}</span>
          {o.description && (
            <span className="block text-xs text-gray-500 dark:text-gray-400">{o.description}</span>
          )}
        </button>
      </li>
    ))}
    {!options.length && (
      <li className="px-3 py-2 text-xs text-gray-500">
        {allowCustom
          ? "Perusahaan baru akan disimpan bersama peserta."
          : "Pelatihan tidak ditemukan."}
      </li>
    )}
  </ul>
);

export default SearchSelectList;
