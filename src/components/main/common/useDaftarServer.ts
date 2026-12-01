"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function useDaftarServer(path: string, query: string, tetap?: Record<string, string>) {
  const router = useRouter();
  const [memuat, mulai] = useTransition();
  const buka = (kata: string, page: number) => {
    const params = new URLSearchParams(tetap);
    if (kata.trim()) params.set("q", kata.trim().slice(0, 100));
    if (page > 1) params.set("page", String(page));
    mulai(() => router.replace(`${path}?${params}`, { scroll: false }));
  };
  return {
    memuat,
    onSearch: (kata: string) => buka(kata, 1),
    setPage: (page: number) => {
      if (!memuat) buka(query, page);
    },
  };
}
