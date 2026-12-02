"use client";

import { useState } from "react";
import Image from "next/image";
import type { IdentitasAkun } from "@/lib/data/identitasAkun";

export default function AvatarAkun({
  akun,
  ukuran = 36,
}: {
  akun: Pick<IdentitasAkun, "foto" | "inisial">;
  ukuran?: number;
}) {
  const [gagal, setGagal] = useState<string | null>(null);
  return (
    <span
      aria-hidden="true"
      style={{ width: ukuran, height: ukuran }}
      className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
    >
      {akun.foto && gagal !== akun.foto ? (
        <Image
          src={akun.foto}
          alt=""
          width={ukuran}
          height={ukuran}
          unoptimized
          className="size-full object-cover"
          onError={() => setGagal(akun.foto)}
        />
      ) : (
        akun.inisial
      )}
    </span>
  );
}
