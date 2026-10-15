"use client";
import React, { useState, useTransition } from "react";
import Input from "@/components/form/input/InputField";
import { Table, TableHeader, TableRow, TableCell } from "@/components/ui/table";
import DataTableBody from "./DataTableBody";
import DataTablePagination from "./DataTablePagination";
import { DataTableProps } from "./dataTableTypes";

/** Kelas kotak tabel. */
const KELAS_TABEL = [
  "compact-data-table overflow-hidden rounded-xl border border-gray-200 bg-white",
  "dark:border-white/[0.05] dark:bg-white/[0.03]",
].join(" ");

/** Kelas toolbar pencarian. */
const KELAS_TOOLBAR = [
  "flex items-center justify-between gap-4 p-4 lg:gap-3 lg:p-3.5",
  "border-b border-gray-100 dark:border-white/[0.05]",
].join(" ");

/** Kelas kolom header; spasi di akhir menyambung kelas tambahan dari kolom. */
const KELAS_HEADER =
  [
    "px-4 py-2 lg:px-3.5 lg:py-1.5 text-left text-xs font-semibold text-gray-500",
    "uppercase tracking-wider dark:text-gray-400",
  ].join(" ") + " ";

function DataTable<T extends { id: string }>({
  data,
  columns,
  totalPages,
  currentPage,
  totalItems,
  onPageChange,
  onSearch,
  searchValue = "",
  searchPlaceholder = "Cari...",
  emptyText = "Tidak ada data.",
  isLoading = false,
}: DataTableProps<T>) {
  const [localSearch, setLocalSearch] = useState(searchValue);
  const [, startTransition] = useTransition();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalSearch(val);
    startTransition(() => {
      onSearch(val);
    });
  };

  return (
    <div className={KELAS_TABEL}>
      <div className={KELAS_TOOLBAR}>
        <div className="w-full max-w-sm">
          <Input
            placeholder={searchPlaceholder}
            value={localSearch}
            onChange={handleSearchChange}
          />
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
          {totalItems} data
        </p>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-gray-100 dark:border-white/[0.05]">
              {columns.map((col, i) => (
                <TableCell key={i} isHeader className={KELAS_HEADER + (col.className ?? "")}>
                  {col.header}
                </TableCell>
              ))}
            </TableRow>
          </TableHeader>
          <DataTableBody
            data={data}
            columns={columns}
            isLoading={isLoading}
            emptyText={emptyText}
          />
        </Table>
      </div>
      <DataTablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
}

export default DataTable;
