"use client";
import React from "react";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";

interface KelasFieldsProps {
  /** Kelas pada form saat ini */
  ks: string[];
  /** Isi input kelas baru */
  kBaru: string;
  /** Mengubah isi input kelas baru */
  setKBaru: (v: string) => void;
  /** Menambah kelas dari input (juga lewat Enter) */
  tambahK: () => void;
  /** Menghapus satu kelas dari daftar form */
  hapusK: (k: string) => void;
}

/** Bagian kelas pada form pelatihan: daftar kelas dan penambahan cepat. */
const KelasFields: React.FC<KelasFieldsProps> = ({ ks, kBaru, setKBaru, tambahK, hapusK }) => (
  <>
    <Label className="mb-1 mt-3 text-xs">Kelas</Label>
    <div className="mb-2 flex min-h-7 flex-wrap gap-1">
      {ks.length === 0 && <span className="text-xs text-gray-400">Belum ada kelas</span>}
      {ks.map((k) => (
        <button key={k} type="button" title="Hapus kelas" onClick={() => hapusK(k)}>
          <Badge size="sm" color="light">
            {k} ✕
          </Badge>
        </button>
      ))}
    </div>
    <div
      className="flex gap-2"
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          tambahK();
        }
      }}
    >
      <div className="flex-1">
        <Input
          value={kBaru}
          onChange={(e) => setKBaru(e.target.value)}
          placeholder="Nama kelas, lalu Enter"
        />
      </div>
      <Button size="sm" variant="outline" onClick={tambahK}>
        Tambah
      </Button>
    </div>
  </>
);

export default KelasFields;
