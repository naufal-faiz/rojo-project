import Button from "@/components/ui/button/Button";
import type { Dok, Jenis } from "@/lib/mock/types";
import DokumenChips from "./DokumenChips";

export default function PenggantiDokumen({
  jenis,
  lama,
  baru,
  sibuk,
  konfirmasi,
}: {
  jenis: Jenis;
  lama?: Dok;
  baru: Dok;
  sibuk: boolean;
  konfirmasi: (terima: boolean) => void;
}) {
  return (
    <div className="mt-1.5 space-y-2">
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1 text-xs">
        <dt className="text-gray-600 dark:text-gray-400">File aktif</dt>
        <dd className="min-w-0">
          {lama ? (
            <DokumenChips dok={{ [jenis]: lama }} tampil={[jenis]} nama={{ [jenis]: lama.nama }} />
          ) : (
            <span className="text-gray-500">Belum ada</span>
          )}
        </dd>
        <dt className="text-gray-600 dark:text-gray-400">Pengganti</dt>
        <dd className="min-w-0">
          <DokumenChips
            dok={{ [jenis]: baru }}
            tampil={[jenis]}
            nama={{ [jenis]: baru.nama }}
            warna="warning"
          />
        </dd>
      </dl>
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          size="sm"
          className="h-8"
          variant="outline"
          disabled={sibuk}
          onClick={() => konfirmasi(false)}
        >
          Batal
        </Button>
        <Button size="sm" className="h-8" disabled={sibuk} onClick={() => konfirmasi(true)}>
          Ganti file
        </Button>
      </div>
    </div>
  );
}
