import Link from "next/link";

export default function TautanDaftarPendaftaran({
  halaman,
}: {
  halaman: "pendaftaran" | "antrean";
}) {
  return (
    <Link
      href={`/${halaman}`}
      className="mb-3 inline-block text-sm text-blue-700 dark:text-blue-300"
    >
      {halaman === "antrean" ? "Tampilkan seluruh antrean" : "Tampilkan semua pendaftaran"}
    </Link>
  );
}
