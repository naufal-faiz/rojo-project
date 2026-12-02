import { penggunaAksi } from "@/lib/data/sesiAksi";
import { versiFoto } from "@/lib/data/identitasAkun";
import { penyimpananFoto } from "@/lib/data/fotoProfil";

export async function GET() {
  const user = await penggunaAksi("akses_dashboard");
  if (!user) return new Response(null, { status: 401 });
  const versi = versiFoto(user);
  if (!versi) return new Response(null, { status: 404 });

  try {
    const { data } = await penyimpananFoto().download(`${user.id}/${versi}`);
    if (!data || !["image/jpeg", "image/png"].includes(data.type)) {
      return new Response(null, { status: 404 });
    }
    return new Response(data, {
      headers: {
        "Content-Type": data.type,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
