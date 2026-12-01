"use client";

import { useId } from "react";
import Label from "@/components/form/Label";
import { labelClass } from "./formStyles";

export default function JenisKelaminField({
  value,
  onChange,
}: {
  value?: "L" | "P" | "";
  onChange: (value: "L" | "P" | "") => void;
}) {
  const id = useId();
  return (
    <div>
      <Label htmlFor={id} className={labelClass}>
        Jenis kelamin *
      </Label>
      <select
        id={id}
        value={value ?? ""}
        className="h-9 w-full rounded-lg border border-gray-300 bg-transparent px-2 text-sm dark:border-gray-700"
        onChange={(e) => {
          const pilihan = e.target.value;
          onChange(pilihan === "L" || pilihan === "P" ? pilihan : "");
        }}
      >
        <option value="">Pilih</option>
        <option value="L">Laki-laki</option>
        <option value="P">Perempuan</option>
      </select>
    </div>
  );
}
