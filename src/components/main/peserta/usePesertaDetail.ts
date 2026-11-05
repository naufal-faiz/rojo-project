"use client";
import { useMemo, useState } from "react";
import { useToast } from "@/lib/context/ToastContext";
import type { Pendaftaran } from "@/lib/mock/types";
import { label } from "@/lib/mock/pendaftaranHelpers";
import { useStore } from "@/lib/mock/useStore";
/** Nilai awal detail peserta baru. */
const baru: Pendaftaran = {
  id: "",
  nik: "",
  nama: "",
  tempatLahir: "",
  tglLahir: "",
  hp: "",
  alamat: "",
  perusahaan: "",
  depot: "",
  alamatUsaha: null,
  dok: {},
  status: "DRAFT",
  catatan: "",
  masterOnly: true,
};

/**
 * State detail peserta: field form, daftar perusahaan, riwayat pelatihan, dan simpan.
 * `m` null berarti menambah peserta baru ke master.
 */
export function usePesertaDetail(m: Pendaftaran | null, onClose: () => void) {
  const nilai = m ?? baru;
  const baruMode = !m;
  const { rows, permohonan, setRows, add } = useStore();
  const { notify } = useToast();
  const [f, setF] = useState<Pendaftaran>(nilai);
  const perusahaan = useMemo(() => {
    const map = new Map<string, Pendaftaran>();
    rows.forEach((r) => {
      if (r.perusahaan && !map.has(label(r))) map.set(label(r), r);
    });
    return [...map.values()];
  }, [rows]);
  const pilihPerusahaan = (value: string) => {
    const match = perusahaan.find((r) => label(r) === value);
    setF((s) => ({
      ...s,
      perusahaan: match?.perusahaan ?? value,
      depot: match?.depot ?? "",
      alamatUsaha: match?.alamatUsaha ?? null,
    }));
  };
  const riwayat = rows.filter((r) => r.nik === nilai.nik && r.permohonanId);
  const simpan = () => {
    if (baruMode && !/^\d{16}$/.test(f.nik)) {
      return notify("error", "NIK tidak valid", "NIK harus 16 digit angka.");
    }
    if (baruMode && rows.some((r) => r.nik === f.nik)) {
      return notify("error", "NIK sudah terdaftar", "Peserta ini sudah ada di master.");
    }
    if (!f.nama || !f.tempatLahir || !f.tglLahir) {
      return notify("error", "Data belum lengkap", "Nama, tempat dan tanggal lahir wajib diisi.");
    }
    const alamatUsaha = f.alamatUsaha?.trim() || null;
    if (baruMode) {
      add({ ...f, alamatUsaha, masterOnly: true });
      notify("success", "Berhasil", "Peserta ditambahkan ke master.");
      return onClose();
    }
    const { nama, tempatLahir, tglLahir, hp, alamat, perusahaan, depot } = f;
    setRows((r) =>
      r.map((x) =>
        x.nik === nilai.nik
          ? { ...x, nama, tempatLahir, tglLahir, hp, alamat, perusahaan, depot, alamatUsaha }
          : x,
      ),
    );
    notify("success", "Berhasil", "Data peserta diperbarui.");
    onClose();
  };
  return { m: nilai, baruMode, f, setF, perusahaan, pilihPerusahaan, riwayat, permohonan, simpan };
}
