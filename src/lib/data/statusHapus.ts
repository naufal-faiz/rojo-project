import type { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { KodeGalat } from "./galat";

type Transaksi = Prisma.TransactionClient;
type Operasi = {
  mode: "hapus" | "pulihkan";
  bolehUbah: (tx: Transaksi) => Promise<boolean>;
  ubah: (tx: Transaksi, deletedAt: Date | null) => Promise<{ count: number }>;
};

export async function ubahStatusHapus({
  mode,
  bolehUbah,
  ubah,
}: Operasi): Promise<{ sukses: true } | { sukses: false; kode: KodeGalat }> {
  try {
    return await prisma.$transaction(
      async (tx) => {
        if (!(await bolehUbah(tx))) {
          return {
            sukses: false,
            kode: mode === "hapus" ? "TURUNAN_AKTIF" : "INDUK_TIDAK_AKTIF",
          };
        }
        const { count } = await ubah(tx, mode === "hapus" ? new Date() : null);
        return count === 1 ? { sukses: true } : { sukses: false, kode: "DATA_BERUBAH" };
      },
      { isolationLevel: "Serializable" },
    );
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2034") {
      return { sukses: false, kode: "DATA_BERUBAH" };
    }
    throw error;
  }
}
