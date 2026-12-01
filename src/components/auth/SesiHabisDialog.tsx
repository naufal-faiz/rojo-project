"use client";

import ConfirmDialog from "@/components/main/common/ConfirmDialog";
import { pesanGalat } from "@/lib/data/galat";
import { useRouter } from "next/navigation";

export default function SesiHabisDialog() {
  const router = useRouter();
  const tutup = () => router.replace("/auth/signin");

  return (
    <ConfirmDialog
      isOpen
      onClose={tutup}
      onConfirm={tutup}
      title="Sesi berakhir"
      message={pesanGalat.SESI_HABIS}
      confirmLabel="Masuk kembali"
      cancelLabel="Tutup"
      variant="primary"
    />
  );
}
