import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { amanLanjut, berandaPeran } from "@/lib/akun";
import {
  COOKIE_PKCE,
  SITUS,
  ambilAkses,
  panggil,
  simpanSesi,
} from "@/lib/supabase";

const ke = (jalur) => NextResponse.redirect(new URL(jalur, SITUS));

// Tujuan link email, dan tempat kembali setelah masuk lewat Google
export async function GET(request) {
  const cookie = await cookies();
  const kode = request.nextUrl.searchParams.get("code");
  let pkce = {};
  try {
    pkce = JSON.parse(cookie.get(COOKIE_PKCE)?.value ?? "{}");
  } catch {
    // Cookie rusak dianggap tidak ada
  }
  cookie.delete(COOKIE_PKCE);

  if (!kode) return ke("/login?pesan=link-habis");
  // Konfirmasi pendaftaran, atau link dibuka di HP lain: emailnya sudah sah,
  // tinggal masuk dengan kata sandinya
  if (!pkce.rahasia || pkce.jenis === "daftar") {
    const lanjut = amanLanjut(pkce.lanjut);
    return ke(
      `/login?pesan=email-sah${lanjut ? `&lanjut=${encodeURIComponent(lanjut)}` : ""}`,
    );
  }

  const { data, galat } = await panggil("/token?grant_type=pkce", {
    isi: { auth_code: kode, code_verifier: pkce.rahasia },
  });
  if (galat) return ke("/login?pesan=link-habis");
  const akses = await ambilAkses(data.access_token);
  if (!akses?.aktif) return ke("/login?pesan=nonaktif");
  simpanSesi(cookie, data);
  return ke(amanLanjut(pkce.lanjut) || berandaPeran(akses.peran));
}
