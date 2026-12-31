import "server-only";

import { COOKIE_CALON, SITUS } from "./supabase";

// Reka meminta tanda pengenal langsung ke Google, bukan lewat alamat Supabase,
// supaya layar Google menampilkan alamat Reka. Client ID bukan rahasia.
// Alamat KEMBALI harus terdaftar di Google Cloud > Clients.
const CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID ??
  "853330561149-gg7071l5r8pvs097u2b425t6sd6q1hqk.apps.googleusercontent.com";
const KEMBALI = `${SITUS}/auth/google`;
const COOKIE = "reka-google";

// Google mengirim jawabannya dari situsnya sendiri, jadi cookie ini harus boleh
// ikut dari situs lain. Isinya sekali pakai dan hanya berlaku 10 menit.
const SIFAT = {
  httpOnly: true,
  sameSite: "none",
  secure: true,
  path: "/auth/google",
};

const acak = () =>
  Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");

// Cookie di atas hanya bisa dipakai di alamat https
export const googleLangsung = SITUS.startsWith("https://");

export async function alamatGoogle(cookie, lanjut) {
  const tiket = { tanda: acak(), nonce: acak(), lanjut };
  const sidik = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(tiket.nonce),
  );
  cookie.set(COOKIE, JSON.stringify(tiket), { ...SIFAT, maxAge: 60 * 10 });
  return `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: KEMBALI,
    response_type: "id_token",
    response_mode: "form_post",
    scope: "openid email profile",
    state: tiket.tanda,
    nonce: Buffer.from(sidik).toString("hex"),
    prompt: "select_account",
  })}`;
}

export function ambilTiketGoogle(cookie) {
  let tiket = null;
  try {
    tiket = JSON.parse(cookie.get(COOKIE)?.value ?? "null");
  } catch {
    // Cookie rusak dianggap tidak ada
  }
  cookie.set(COOKIE, "", { ...SIFAT, maxAge: 0 });
  return tiket?.tanda && tiket?.nonce ? tiket : null;
}

// Nama dan emailnya hanya untuk ditampilkan. Keasliannya diperiksa lagi di
// Supabase saat akunnya dibuat.
export function ambilCalon(cookie) {
  try {
    const { pengenal, nonce } = JSON.parse(cookie.get(COOKIE_CALON).value);
    const isi = JSON.parse(
      Buffer.from(pengenal.split(".")[1], "base64url").toString(),
    );
    return isi.exp * 1000 > Date.now()
      ? { pengenal, nonce, nama: isi.name ?? "", email: isi.email }
      : null;
  } catch {
    return null;
  }
}
