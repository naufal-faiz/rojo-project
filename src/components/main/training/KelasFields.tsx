"use client";

import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import type { DraftKelas } from "@/lib/data/pelatihanTypes";

interface KelasFieldsProps {
  ks: DraftKelas[];
  setKs: (v: DraftKelas[]) => void;
  kBaru: string;
  setKBaru: (v: string) => void;
  sibuk: boolean;
}

export default function KelasFields({ ks, setKs, kBaru, setKBaru, sibuk }: KelasFieldsProps) {
  const tambah = () => {
    const nama = kBaru.trim();
    if (!nama || sibuk) return;
    setKs([...ks, { nama }]);
    setKBaru("");
  };

  return (
    <>
      <Label className="mb-1 mt-3 text-xs">Kelas</Label>
      <div className="mb-2 flex max-h-44 flex-col gap-2 overflow-auto">
        {ks.length === 0 && <span className="text-xs text-gray-400">Belum ada kelas</span>}
        {ks.map((kelas, index) => (
          <div className="flex gap-2" key={kelas.id ?? index}>
            <div className="flex-1">
              <Label htmlFor={`nama-kelas-${index}`} className="sr-only">
                Nama kelas {index + 1}
              </Label>
              <Input
                id={`nama-kelas-${index}`}
                value={kelas.nama}
                disabled={sibuk}
                onChange={(e) =>
                  setKs(ks.map((k, i) => (i === index ? { ...k, nama: e.target.value } : k)))
                }
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              disabled={sibuk}
              onClick={() => setKs(ks.filter((_, i) => i !== index))}
            >
              Hapus
            </Button>
          </div>
        ))}
      </div>
      <div
        className="flex gap-2"
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            tambah();
          }
        }}
      >
        <div className="flex-1">
          <Label htmlFor="kelas-baru" className="sr-only">
            Nama kelas baru
          </Label>
          <Input
            id="kelas-baru"
            value={kBaru}
            disabled={sibuk}
            onChange={(e) => setKBaru(e.target.value)}
            placeholder="Nama kelas, lalu Enter"
          />
        </div>
        <Button size="sm" variant="outline" onClick={tambah} disabled={sibuk || !kBaru.trim()}>
          Tambah
        </Button>
      </div>
    </>
  );
}
