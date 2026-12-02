import Link from "next/link";
import PageHeader from "@/components/main/common/PageHeader";

const topik = [
  [
    "Pendaftaran peserta",
    "Isi data dan unggah lima dokumen sebelum memasukkan peserta ke antrean.",
    "/pendaftaran",
  ],
  ["Unduhan ZIP", "Lihat progres dan unduh ulang hasil yang masih tersedia.", "/notifikasi"],
  [
    "Hasil dan sertifikat",
    "Buka detail kegiatan selesai untuk mengisi hasil atau mengunggah sertifikat.",
    "/master/riwayat-kegiatan",
  ],
  [
    "Keamanan akun",
    "Ubah kata sandi dari pengaturan akun. Hubungi admin internal jika kehilangan akses.",
    "/akun",
  ],
];

export default function Page() {
  return (
    <>
      <PageHeader title="Bantuan" description="Panduan singkat untuk tugas di Rojo Safety Admin." />
      <ul className="max-w-2xl divide-y rounded-lg border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
        {topik.map(([judul, detail, href]) => (
          <li key={href} className="p-4">
            <Link
              href={href}
              className="font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              {judul}
            </Link>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{detail}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
