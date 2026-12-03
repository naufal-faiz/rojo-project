"use client";

import ActionButton from "@/components/main/common/ActionButton";
import DokumenChips from "@/components/main/pendaftaran/DokumenChips";
import { CloseLineIcon } from "@/icons";
import type { Pendaftaran } from "@/lib/mock/types";
import { label } from "@/lib/mock/pendaftaranHelpers";

const daftarClass = [
  "max-h-[360px] divide-y divide-gray-100 overflow-y-auto rounded-xl",
  "border border-gray-200 dark:divide-white/5 dark:border-white/10",
].join(" ");

export default function KelolaPesertaTable({
  peserta,
  keluarkan,
  sibuk,
}: {
  peserta: Pendaftaran[];
  keluarkan?: (r: Pendaftaran) => void;
  sibuk: boolean;
}) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-gray-700 dark:text-gray-300">
        Peserta ({peserta.length})
      </p>
      <ul className={daftarClass}>
        {peserta.length === 0 && (
          <li className="p-4 text-center text-sm text-gray-500">
            {keluarkan ? "Belum ada peserta. Pilih dari antrean." : "Belum ada peserta."}
          </li>
        )}
        {peserta.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm text-gray-800 dark:text-white/90">{r.nama}</p>
              <p className="truncate text-xs text-gray-500">{label(r)}</p>
              <DokumenChips dok={r.dok} />
            </div>
            {keluarkan && (
              <ActionButton
                disabled={sibuk}
                tone="error"
                icon={<CloseLineIcon />}
                onClick={() => keluarkan(r)}
              >
                Keluarkan
              </ActionButton>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
