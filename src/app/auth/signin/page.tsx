import SignInForm from "@/components/auth/SignInForm";
import SesiHabisDialog from "@/components/auth/SesiHabisDialog";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rojo Safety - Masuk Admin",
  description:
    "Login ke dashboard admin Rojo Safety Penyedia Jasa Kesehatan, Keselamatan Kerja di Bekasi",
};

export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ sesi?: string }>;
}) {
  const { sesi } = await searchParams;
  return (
    <>
      <SignInForm />
      {sesi === "habis" && <SesiHabisDialog />}
    </>
  );
}
