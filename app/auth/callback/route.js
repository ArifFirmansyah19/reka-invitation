import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { amanLanjut, berandaPeran, perluNomor } from "@/lib/akun";
import {
  COOKIE_PKCE,
  SITUS,
  ambilAkses,
  panggil,
  simpanSesi,
  tandaiPulih,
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

  if (!kode) {
    // Link email yang basi membawa error_code. Tanpa itu, berarti layar
    // Google ditutup atau ditolak.
    const batal =
      pkce.rahasia &&
      pkce.jenis !== "daftar" &&
      request.nextUrl.searchParams.get("error") === "access_denied" &&
      !request.nextUrl.searchParams.has("error_code");
    return ke(`/login?pesan=${batal ? "google-batal" : "link-habis"}`);
  }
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
  const lanjut = amanLanjut(pkce.lanjut);
  if (lanjut === "/reset-password") tandaiPulih(cookie);
  // Masuk lewat Google tidak membawa nomor WhatsApp, jadi diminta di sini
  else if (await perluNomor(akses, data.access_token))
    return ke(`/lengkapi?lanjut=${encodeURIComponent(lanjut)}`);
  return ke(lanjut || berandaPeran(akses.peran));
}
