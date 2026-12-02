import { redirect } from "next/navigation";
import PageHeader from "@/components/main/common/PageHeader";
import AkunForm from "@/components/main/Dropdown/AkunForm";
import EmailAkunForm from "@/components/main/Dropdown/EmailAkunForm";
import { penggunaAksi } from "@/lib/data/sesiAksi";
import Badge from "@/components/ui/badge/Badge";

const panel = [
  "rounded-xl border border-gray-200 bg-white p-5",
  "dark:border-gray-800 dark:bg-gray-900",
].join(" ");
const penyedia: Record<string, string> = { email: "Email dan kata sandi", google: "Google" };

export default async function Page() {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) redirect("/auth/signin");

  return (
    <>
      <PageHeader
        title="Pengaturan akun"
        description="Kelola akses masuk dan keamanan akun Anda."
      />
      <div className="grid max-w-4xl gap-4 lg:grid-cols-2">
        <section className={panel}>
          <h2 className="font-semibold">Email masuk</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="break-all">{user.email}</span>
            <Badge size="sm" color={user.email_confirmed_at ? "success" : "warning"}>
              {user.email_confirmed_at ? "Terverifikasi" : "Belum terverifikasi"}
            </Badge>
          </div>
          <EmailAkunForm aktif={process.env.AUTH_EMAIL_CHANGE_ENABLED === "true"} />
        </section>
        <AkunForm />
        <section className={panel}>
          <h2 className="font-semibold">Akun tertaut</h2>
          {user.identities?.length ? (
            <ul className="mt-2 space-y-2 text-sm">
              {user.identities.map((item) => (
                <li className="flex items-center justify-between gap-2" key={item.identity_id}>
                  <span>{penyedia[item.provider] ?? item.provider}</span>
                  <Badge size="sm" color="success">
                    Tertaut
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Belum ada identitas tertaut.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
