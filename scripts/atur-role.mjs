import { createClient } from "@supabase/supabase-js";

async function main() {
  const [id, role] = process.argv.slice(2);
  const valid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
  if (!valid.test(id ?? "") || !["marketing", "administrator"].includes(role)) {
    throw Error("Gunakan UUID akun dan role marketing atau administrator.");
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw Error("Isi konfigurasi Supabase server di environment lokal.");
  const { auth } = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await auth.admin.getUserById(id);
  if (error || !data.user) throw Error("Akun tidak ditemukan di project Supabase ini.");
  const hasil = await auth.admin.updateUserById(id, {
    app_metadata: { ...data.user.app_metadata, rojo_role: role },
  });
  if (hasil.error || hasil.data.user?.app_metadata.rojo_role !== role) {
    throw Error("Role belum berhasil disimpan.");
  }
  console.log(`Role ${role} tersimpan. Minta pengguna masuk kembali.`);
}

try {
  await main();
} catch (error) {
  console.error(
    error instanceof Error && !("status" in error) ? error.message : "Pengaturan role gagal.",
  );
  process.exitCode = 1;
}
