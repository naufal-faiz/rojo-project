import React from "react";

/** Satu kolom tabel: header wajib, isi boleh dari accessor atau cell. */
export interface Column<T> {
  /** Label kolom */
  header: string;
  /** Key dari data atau fungsi render kustom */
  accessor?: keyof T;
  cell?: (row: T) => React.ReactNode;
  className?: string;
}

/** Props tabel: data, kolom, paginasi, dan pencarian. */
export interface DataTableProps<T> {
  /** Data array yang akan ditampilkan */
  data: T[];
  /** Definisi kolom */
  columns: Column<T>[];
  /** Total halaman untuk paginasi */
  totalPages: number;
  /** Halaman saat ini */
  currentPage: number;
  /** Total item */
  totalItems: number;
  /** Callback saat halaman berubah */
  onPageChange: (page: number) => void;
  /** Callback saat query pencarian berubah */
  onSearch: (query: string) => void;
  /** Nilai search awal */
  searchValue?: string;
  /** Placeholder search */
  searchPlaceholder?: string;
  /** Teks ketika data kosong */
  emptyText?: string;
  /** Loading state */
  isLoading?: boolean;
}
