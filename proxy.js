import { NextResponse } from "next/server";
import {
  COOKIE_AKSES,
  COOKIE_AKUN,
  COOKIE_SEGAR,
  hapusSesi,
  panggil,
  simpanSesi,
  tandaiAkun,
} from "@/lib/supabase";

// Memperpanjang sesi yang hampir habis sebelum halaman dibuka, supaya pengguna
// tidak tiba-tiba keluar. Pemeriksaan izinnya ada di layout masing-masing.
export async function proxy(request) {
  const segar = request.cookies.get(COOKIE_SEGAR)?.value;
  const akses = request.cookies.get(COOKIE_AKSES)?.value;
  if (akses || !segar) {
    const jawaban = NextResponse.next();
    // Yang sudah masuk sebelum tanda akun ini ada
    if (akses && !request.cookies.has(COOKIE_AKUN))
      tandaiAkun(jawaban.cookies, akses);
    return jawaban;
  }

  const { data, kode } = await panggil("/token?grant_type=refresh_token", {
    isi: { refresh_token: segar },
  });
  if (data?.access_token) {
    request.cookies.set(COOKIE_AKSES, data.access_token);
    request.cookies.set(COOKIE_SEGAR, data.refresh_token);
    const jawaban = NextResponse.next({ request });
    simpanSesi(jawaban.cookies, data);
    return jawaban;
  }
  const jawaban = NextResponse.next();
  if (kode !== "jaringan") hapusSesi(jawaban.cookies);
  return jawaban;
}

export const config = {
  matcher: [
    "/buka",
    "/user/:path*",
    "/drive/:path*",
    "/qr/:path*",
    "/admin/:path*",
    "/invoice/:path*",
    "/pratinjau/:path*",
    "/login",
    "/register",
    "/reset-password",
    "/lengkapi",
    "/api/chat/:path*",
    "/api/penyimpanan",
  ],
};
