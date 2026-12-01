"use client";

import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import type { Pendaftaran } from "@/lib/mock/types";

const catatanClass = [
  "w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm",
  "text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden",
  "focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90",
].join(" ");

export default function AntreanKembalikanModal({
  target,
  catatan,
  setCatatan,
  kirim,
  onClose,
  sibuk,
}: {
  target: Pendaftaran | null;
  catatan: string;
  setCatatan: (v: string) => void;
  kirim: () => void;
  onClose: () => void;
  sibuk: boolean;
}) {
  return (
    <ConfirmDialog
      isOpen={!!target}
      onClose={onClose}
      onConfirm={kirim}
      title="Kembalikan ke Anggi?"
      confirmLabel="Kembalikan"
      variant="warning"
      message={`${target?.nama ?? ""}. Tulis dokumen atau data yang perlu diperbaiki.`}
      isLoading={sibuk}
    >
      <textarea
        aria-label="Catatan pengembalian"
        rows={3}
        value={catatan}
        disabled={sibuk}
        onChange={(e) => setCatatan(e.target.value)}
        className={catatanClass}
      />
    </ConfirmDialog>
  );
}
