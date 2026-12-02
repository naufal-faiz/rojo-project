import { redirect } from "next/navigation";
import PageHeader from "@/components/main/common/PageHeader";
import AkunForm from "@/components/main/Dropdown/AkunForm";
import Badge from "@/components/ui/badge/Badge";
import { penggunaAksi } from "@/lib/data/sesiAksi";

export default async function Page() {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) redirect("/auth/signin");

  return (
    <>
      <PageHeader title="Pengaturan akun" description="Kelola keamanan akun Anda." />
      <dl className="mb-4 text-sm">
        <dt className="font-medium">Email masuk</dt>
        <dd className="break-all text-gray-600 dark:text-gray-400">{user.email}</dd>
        <dd className="mt-1">
          <Badge size="sm" color={user.email_confirmed_at ? "success" : "warning"}>
            {user.email_confirmed_at ? "Email terverifikasi" : "Email belum terverifikasi"}
          </Badge>
        </dd>
      </dl>
      <AkunForm />
    </>
  );
}
