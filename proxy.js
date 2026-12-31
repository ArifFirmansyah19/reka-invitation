import { NextResponse } from "next/server";
import {
  COOKIE_AKSES,
  COOKIE_AKTIF,
  COOKIE_AKUN,
  COOKIE_SEGAR,
  hapusSesi,
  panggil,
  simpanSesi,
  tandaiAktif,
  tandaiAkun,
} from "@/lib/supabase";

const HARUS_MASUK = /^\/(user|admin|buka|terima)(\/|$)/;
const segarkan = (token) =>
  panggil("/token?grant_type=refresh_token", { isi: { refresh_token: token } });

// Sudah 1 jam tanpa kegiatan: sesinya dicabut di Supabase, bukan hanya
// dilupakan di perangkat ini
async function akhiri(request, akses, segar, dibuka) {
  if (dibuka) {
    const token = akses ?? (await segarkan(segar)).data?.access_token;
    if (token) await panggil("/logout?scope=local", { token });
  }
  const { pathname, searchParams } = request.nextUrl;
  let jawaban;
  if (request.method === "GET" && HARUS_MASUK.test(pathname)) {
    searchParams.delete("_rsc");
    const cari = searchParams.toString();
    const tujuan = new URL("/login", request.url);
    tujuan.searchParams.set("pesan", "sesi-habis");
    tujuan.searchParams.set("lanjut", pathname + (cari && `?${cari}`));
    jawaban = NextResponse.redirect(tujuan);
  } else {
    request.cookies.delete(COOKIE_AKSES);
    request.cookies.delete(COOKIE_SEGAR);
    jawaban = NextResponse.next({ request });
  }
  hapusSesi(jawaban.cookies);
  return jawaban;
}

// Memperpanjang sesi yang hampir habis sebelum halaman dibuka, supaya pengguna
// tidak tiba-tiba keluar. Pemeriksaan izinnya ada di layout masing-masing.
export async function proxy(request) {
  const segar = request.cookies.get(COOKIE_SEGAR)?.value;
  const akses = request.cookies.get(COOKIE_AKSES)?.value;
  if (!akses && !segar) return NextResponse.next();
  // Hanya membuka halaman yang dihitung kegiatan. Pembaruan chat dan
  // notifikasi berjalan sendiri, jadi tidak ikut.
  const dibuka = request.headers.get("sec-fetch-mode") === "navigate";
  if (!request.cookies.has(COOKIE_AKTIF))
    return akhiri(request, akses, segar, dibuka);

  // Alamat halaman depan ditulis langsung padahal masih masuk: kembali ke
  // halamannya sendiri. Lewat tombol Buka website tetap boleh, juga dari
  // aplikasi ke browser.
  if (
    ["/", "/en"].includes(request.nextUrl.pathname) &&
    dibuka &&
    request.headers.get("sec-fetch-site") !== "same-origin" &&
    request.nextUrl.searchParams.get("dari") !== "aplikasi"
  )
    return NextResponse.redirect(new URL("/buka", request.url));

  if (akses) {
    const jawaban = NextResponse.next();
    // Yang sudah masuk sebelum tanda akun ini ada
    if (!request.cookies.has(COOKIE_AKUN)) tandaiAkun(jawaban.cookies, akses);
    if (dibuka) tandaiAktif(jawaban.cookies);
    return jawaban;
  }

  const { data, kode } = await segarkan(segar);
  if (data?.access_token) {
    request.cookies.set(COOKIE_AKSES, data.access_token);
    request.cookies.set(COOKIE_SEGAR, data.refresh_token);
    const jawaban = NextResponse.next({ request });
    simpanSesi(jawaban.cookies, data);
    if (dibuka) tandaiAktif(jawaban.cookies);
    return jawaban;
  }
  const jawaban = NextResponse.next();
  if (kode !== "jaringan") hapusSesi(jawaban.cookies);
  return jawaban;
}

export const config = {
  matcher: [
    // Halaman depan hanya diperiksa untuk yang punya sesi, tamu tetap cepat
    { source: "/", has: [{ type: "cookie", key: "reka-segar" }] },
    { source: "/en", has: [{ type: "cookie", key: "reka-segar" }] },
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
    "/terima/:path*",
    "/api/chat/:path*",
    "/api/penyimpanan",
  ],
};
