import type { User } from "@supabase/supabase-js";

export function biodataAkun(user: User) {
  const data = user.user_metadata;
  const isi = (key: string) => (typeof data?.[key] === "string" ? (data[key] as string) : "");
  const [depan = "", ...belakang] = (isi("nama") || isi("full_name") || isi("name"))
    .trim()
    .split(/\s+/);
  return {
    namaDepan: isi("nama_depan") || depan,
    namaBelakang: isi("nama_depan") ? isi("nama_belakang") : belakang.join(" "),
    noHp: isi("no_hp"),
    tempatLahir: isi("tempat_lahir"),
    tanggalLahir: isi("tanggal_lahir"),
    jenisKelamin: isi("jenis_kelamin"),
    jabatan: isi("jabatan"),
  };
}

export type BiodataAkun = ReturnType<typeof biodataAkun>;

export function bacaBiodataForm(form: FormData) {
  const teks = (key: keyof BiodataAkun) => {
    const nilai = form.get(key);
    return typeof nilai === "string" ? nilai.trim() : "";
  };
  const namaDepan = teks("namaDepan");
  const namaBelakang = teks("namaBelakang");
  const noHp = teks("noHp");
  const tempatLahir = teks("tempatLahir");
  const tanggalLahir = teks("tanggalLahir");
  const jenisKelamin = teks("jenisKelamin");
  const jabatan = teks("jabatan");
  if (!namaDepan || namaDepan.length > 60 || namaBelakang.length > 60) {
    return "NAMA_PROFIL_TIDAK_VALID" as const;
  }
  if (noHp && !/^\+?\d{8,15}$/.test(noHp)) return "NO_HP_PROFIL_TIDAK_VALID" as const;
  if (tempatLahir.length > 80 || jabatan.length > 80 || !["", "L", "P"].includes(jenisKelamin)) {
    return "BIODATA_TIDAK_VALID" as const;
  }
  if (tanggalLahir) {
    const tanggal = new Date(tanggalLahir);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(tanggalLahir) ||
      !Number.isFinite(+tanggal) ||
      tanggal.toISOString().slice(0, 10) !== tanggalLahir ||
      tanggal > new Date()
    )
      return "BIODATA_TIDAK_VALID" as const;
  }
  return {
    nama_depan: namaDepan,
    nama_belakang: namaBelakang || null,
    no_hp: noHp || null,
    tempat_lahir: tempatLahir || null,
    tanggal_lahir: tanggalLahir || null,
    jenis_kelamin: jenisKelamin || null,
    jabatan: jabatan || null,
  };
}
