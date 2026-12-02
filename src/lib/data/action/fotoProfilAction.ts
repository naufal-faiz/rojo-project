"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { penggunaAksi } from "@/lib/data/sesiAksi";
import { createClient } from "@/lib/supabase/server";
import { cocokIsiDokumen } from "@/lib/data/dokumenInput";
import { penyimpananFoto } from "@/lib/data/fotoProfil";
import { versiFoto } from "@/lib/data/identitasAkun";
import type { HasilData } from "@/lib/data/pesertaInput";

export async function simpanFotoProfil(form: FormData): Promise<HasilData> {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) return { sukses: false, kode: "SESI_HABIS" };
  const file = form.get("foto");
  if (
    !(file instanceof File) ||
    !file.size ||
    file.size > 768 * 1024 ||
    !["image/jpeg", "image/png"].includes(file.type)
  ) {
    return { sukses: false, kode: "FOTO_PROFIL_TIDAK_VALID" };
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!cocokIsiDokumen(file.type, bytes)) {
      return { sukses: false, kode: "FOTO_PROFIL_TIDAK_VALID" };
    }
    const storage = penyimpananFoto();
    const versi = randomUUID();
    const path = `${user.id}/${versi}`;
    const upload = await storage.upload(path, bytes, { contentType: file.type });
    if (upload.error) return { sukses: false, kode: "FOTO_PROFIL_GAGAL" };

    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ data: { foto_profil: versi } });
    if (error) {
      await storage.remove([path]);
      return { sukses: false, kode: "FOTO_PROFIL_GAGAL" };
    }
    const lama = versiFoto(user);
    if (lama) await storage.remove([`${user.id}/${lama}`]).catch(() => {});
    revalidatePath("/", "layout");
    return { sukses: true, data: undefined };
  } catch {
    return { sukses: false, kode: "FOTO_PROFIL_GAGAL" };
  }
}
