import Link from "next/link";
import type { bacaTindakLanjutDashboard } from "@/lib/data/bacaTindakLanjutDashboard";
import type { Role } from "@/lib/data/izin";

const panel = [
  "mt-4 rounded-xl border border-gray-200 bg-white",
  "dark:border-gray-800 dark:bg-gray-900",
].join(" ");
const tautan = [
  "block rounded-lg px-3 py-2.5 hover:bg-gray-100 focus-visible:bg-gray-100",
  "dark:hover:bg-gray-800 dark:focus-visible:bg-gray-800",
].join(" ");
const tautanSemua = "text-xs font-medium text-brand-700 hover:underline dark:text-brand-400";
const keterangan = "wrap-break-word text-sm text-gray-600 dark:text-gray-400";

export default function TindakLanjutDashboard({
  role,
  daftar,
}: {
  role: Role;
  daftar: Awaited<ReturnType<typeof bacaTindakLanjutDashboard>>;
}) {
  const marketing = role === "marketing";
  const tujuan = marketing ? "/pendaftaran" : "/antrean";
  const deskripsi = marketing ? "Pendaftaran yang dikembalikan" : "Pendaftaran siap diperiksa";
  const kosong = marketing
    ? "Tidak ada pendaftaran yang dikembalikan."
    : "Tidak ada pendaftaran yang siap diperiksa.";

  return (
    <section className={panel} aria-labelledby="judul-tindak-lanjut">
      <div className="flex flex-wrap items-start justify-between gap-2 px-4 pt-4">
        <div>
          <h2 id="judul-tindak-lanjut" className="font-semibold">
            Perlu ditindaklanjuti
          </h2>
          <p className={keterangan}>{deskripsi}</p>
        </div>
        {daftar.length > 0 && (
          <Link href={tujuan} className={tautanSemua}>
            {marketing ? "Buka pendaftaran" : "Buka antrean"}
          </Link>
        )}
      </div>
      {daftar.length ? (
        <ul className="space-y-1 px-2 py-3">
          {daftar.map(({ id, peserta, catatanKembali }) => (
            <li key={id}>
              <Link href={`${tujuan}?pendaftaran=${id}`} prefetch={false} className={tautan}>
                <p className="wrap-break-word text-sm font-medium">{peserta.nama}</p>
                {marketing && catatanKembali && <p className={keterangan}>{catatanKembali}</p>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={`px-4 py-4 ${keterangan}`}>{kosong}</p>
      )}
    </section>
  );
}
