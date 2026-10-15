"use client";
import React from "react";
import { TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Column } from "./dataTableTypes";

/** Kelas baris tabel. */
const KELAS_BARIS = [
  "border-b border-gray-100 last:border-0 hover:bg-gray-50/60",
  "dark:border-white/[0.05] dark:hover:bg-white/[0.03] transition-colors",
].join(" ");

/** Kelas sel isi; spasi di akhir menyambung kelas tambahan dari kolom. */
const KELAS_SEL = "px-4 py-3 lg:px-3.5 lg:py-2.5 text-sm text-gray-700 dark:text-gray-300 ";

/** Kelas baris status (memuat / kosong). */
const KELAS_STATUS = "px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400";

/** Isi satu sel: pakai `cell` bila ada, lalu `accessor`, terakhir "-". */
function isiSel<T>(col: Column<T>, row: T): React.ReactNode {
  if (col.cell) return col.cell(row);
  if (col.accessor) return String(row[col.accessor] ?? "-");
  return "-";
}

interface DataTableBodyProps<T> {
  /** Baris data satu halaman */
  data: T[];
  /** Definisi kolom */
  columns: Column<T>[];
  /** Sedang memuat data */
  isLoading: boolean;
  /** Teks ketika data kosong */
  emptyText: string;
}

/** Badan tabel: baris data, keadaan memuat, dan keadaan kosong. */
function DataTableBody<T extends { id: string }>({
  data,
  columns,
  isLoading,
  emptyText,
}: DataTableBodyProps<T>) {
  if (isLoading) {
    return (
      <TableBody>
        <TableRow>
          <TableCell className={KELAS_STATUS}>
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-500" />
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    );
  }
  if (data.length === 0) {
    return (
      <TableBody>
        <TableRow>
          <TableCell className={KELAS_STATUS}>{emptyText}</TableCell>
        </TableRow>
      </TableBody>
    );
  }
  return (
    <TableBody>
      {data.map((row) => (
        <TableRow key={row.id} className={KELAS_BARIS}>
          {columns.map((col, i) => (
            <TableCell key={i} className={KELAS_SEL + (col.className ?? "")}>
              {isiSel(col, row)}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  );
}

export default DataTableBody;
