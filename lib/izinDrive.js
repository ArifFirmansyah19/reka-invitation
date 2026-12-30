import "server-only";

import { SITUS } from "./supabase";

export const COOKIE_DRIVE = "reka-drive";
export const ALAMAT_KEMBALI = `${SITUS}/drive/kembali`;

// Sambungannya dipakai bersama RekaBooth, pesan suara, dan GaleryManten. untuk menentukan
// halaman mana yang dibuka lagi sesudahnya.
export const halamanTambahan = (dari, id, untuk) =>
  `/${dari === "admin" ? "admin" : "user"}/undangan/${id}/${["suara", "galeri"].includes(untuk) ? untuk : "booth"}`;

const acak = () =>
  Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");

// drive.file hanya memberi akses ke file yang dibuat Reka sendiri. offline
// supaya foto tamu tetap bisa masuk saat pemiliknya tidak membuka Reka.
// email: langsung ke akun itu, tanpa memilih akun lagi.
export async function alamatIzin(clientId, email) {
  const [rahasia, tanda] = [acak(), acak()];
  const sidik = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(rahasia),
  );
  const isian = new URLSearchParams({
    client_id: clientId,
    redirect_uri: ALAMAT_KEMBALI,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/drive.file",
    access_type: "offline",
    prompt: email ? "consent" : "consent select_account",
    ...(email && { login_hint: email }),
    state: tanda,
    code_challenge: Buffer.from(sidik).toString("base64url"),
    code_challenge_method: "S256",
    hl: "id",
  });
  return {
    alamat: `https://accounts.google.com/o/oauth2/v2/auth?${isian}`,
    bekal: { rahasia, tanda },
  };
}
