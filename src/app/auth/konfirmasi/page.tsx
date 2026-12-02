import type { Metadata } from "next";
import Link from "next/link";
import Button from "@/components/ui/button/Button";
import { konfirmasiEmail } from "@/lib/data/action/konfirmasiEmailAction";

export const metadata: Metadata = {
  title: "Konfirmasi email",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; status?: string }>;
}) {
  const { token_hash, type, status } = await searchParams;
  const valid =
    typeof token_hash === "string" &&
    /^[A-Za-z0-9_-]{16,256}$/.test(token_hash) &&
    (type === "email" || type === "email_change") &&
    status !== "gagal";
  return (
    <main className="flex w-full items-center justify-center lg:w-1/2">
      <div className="w-full max-w-sm space-y-3 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
        <h1 className="text-xl font-semibold">Konfirmasi email</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {valid
            ? "Tekan tombol di bawah untuk mengonfirmasi alamat email akun Anda."
            : status === "menunggu"
              ? "Konfirmasi diterima. Periksa kotak masuk lainnya untuk menyelesaikan perubahan email."
              : "Tautan konfirmasi tidak valid atau sudah kedaluwarsa. Hubungi admin untuk tautan baru."}
        </p>
        {valid ? (
          <form action={konfirmasiEmail}>
            <input type="hidden" name="token" value={token_hash} />
            <input type="hidden" name="tipe" value={type} />
            <Button type="submit" size="sm">
              Konfirmasi email
            </Button>
          </form>
        ) : (
          <Link
            href="/auth/signin"
            className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
          >
            Kembali ke halaman masuk
          </Link>
        )}
      </div>
    </main>
  );
}
