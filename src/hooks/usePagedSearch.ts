import { useState } from "react";
import { PAGE_LIMIT } from "@/lib/mock/constants";

/**
 * Pola pencarian + potong halaman yang dipakai tabel.
 * Menyimpan kata kunci dan halaman aktif, lalu mengembalikan baris satu halaman
 * beserta jumlah halaman. Kata kunci mentah diteruskan ke `cari`.
 */
export function usePagedSearch<T>(items: T[], cari: (x: T, q: string) => boolean) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const filtered = items.filter((x) => cari(x, q));
  const data = filtered.slice((page - 1) * PAGE_LIMIT, page * PAGE_LIMIT);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_LIMIT));
  const onSearch = (v: string) => {
    setQ(v);
    setPage(1);
  };
  return { page, setPage, onSearch, filtered, data, totalPages };
}
