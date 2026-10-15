"use client";
import React from "react";
import Pagination from "@/components/main/tables/Pagination";

/** Kelas footer paginasi. */
const KELAS_FOOTER = [
  "flex items-center justify-end px-4 py-3 lg:px-3.5 lg:py-2.5",
  "border-t border-gray-100 dark:border-white/[0.05]",
].join(" ");

interface DataTablePaginationProps {
  /** Halaman saat ini */
  currentPage: number;
  /** Total halaman */
  totalPages: number;
  /** Callback saat halaman berubah */
  onPageChange: (page: number) => void;
}

/** Footer paginasi tabel; tampil hanya bila halaman lebih dari satu. */
const DataTablePagination: React.FC<DataTablePaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;
  return (
    <div className={KELAS_FOOTER}>
      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
    </div>
  );
};

export default DataTablePagination;
