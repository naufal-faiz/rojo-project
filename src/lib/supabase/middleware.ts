import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { bolehMelakukan } from "@/lib/data/izin";

export async function updateSession(request: NextRequest) {
  if (
    request.nextUrl.pathname === "/api/unduhan" ||
    request.nextUrl.pathname === "/api/notifikasi" ||
    request.nextUrl.pathname.startsWith("/api/unduhan/") ||
    request.nextUrl.pathname === "/api/dokumen" ||
    request.nextUrl.pathname.startsWith("/api/dokumen/") ||
    request.nextUrl.pathname === "/api/foto-profil" ||
    request.nextUrl.pathname === "/auth/konfirmasi"
  ) {
    return NextResponse.next();
  }
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  const adaCookieSesi = request.cookies
    .getAll()
    .some(({ name }) => /^sb-.+-auth-token(?:\.\d+)?$/.test(name));

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthPage = request.nextUrl.pathname === "/auth/signin";
  const bolehAkses = bolehMelakukan(user, "akses_dashboard");

  if ((!bolehAkses && !isAuthPage) || (bolehAkses && isAuthPage)) {
    const target = new URL(bolehAkses ? "/" : "/auth/signin", request.url);
    if (!bolehAkses && adaCookieSesi) target.searchParams.set("sesi", "habis");
    const response = NextResponse.redirect(target);
    supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
    return response;
  }

  return supabaseResponse;
}
