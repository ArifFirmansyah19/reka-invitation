import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_AKSES, ambilAkses, db, fungsi, panggil } from "./supabase";

// Peran: "pemilik" (pemilik utama), "pengelola" (admin lain), atau "pengguna"
export const berandaPeran = (peran) =>
  peran === "pengguna" ? "/user" : "/admin";

export const ambilPengguna = cache(async () => {
  const token = (await cookies()).get(COOKIE_AKSES)?.value;
  if (!token) return null;
  // Ditanyakan ke Supabase, jadi token palsu atau yang sudah dicabut ditolak
  const [{ data }, akses] = await Promise.all([
    panggil("/user", { metode: "GET", token }),
    ambilAkses(token),
  ]);
  if (!data?.id || !akses?.aktif) return null;
  return {
    id: data.id,
    email: data.email,
    // Yang mendaftar lewat Google tidak punya kata sandi
    tanpaSandi:
      Boolean(data.identities?.length) &&
      !data.identities.some((i) => i.provider === "email"),
    google:
      /@gmail\.com$/i.test(data.email ?? "") ||
      Boolean(data.identities?.some((i) => i.provider === "google")),
    ...akses,
  };
});

// Pelanggan yang belum punya nomor WhatsApp diminta mengisinya dulu. Pelanggan
// hanya bisa membaca barisnya sendiri, jadi tidak perlu menyebut id.
export async function perluNomor({ peran }, token) {
  if (peran !== "pengguna") return false;
  const { data } = await db("profiles?select=whatsapp", { token });
  return data?.length === 1 && !data[0].whatsapp;
}

// Kode lewat WhatsApp baru ditawarkan kalau pengirimnya sudah dipasang
export const waSiap = cache(
  async () => (await fungsi("akun-wa", { tindakan: "cek" })).siap === true,
);

export async function wajibMasuk(lanjut) {
  const pengguna = await ambilPengguna();
  if (!pengguna) redirect(`/login?lanjut=${encodeURIComponent(lanjut)}`);
  return pengguna;
}

export async function wajibAdmin() {
  const pengguna = await wajibMasuk("/admin");
  if (pengguna.peran === "pengguna") redirect("/user");
  return pengguna;
}

// Halaman keuangan, tim, dan pengaturan
export async function wajibPemilik() {
  const pengguna = await wajibAdmin();
  if (pengguna.peran !== "pemilik") redirect("/admin");
  return pengguna;
}

// Hanya menerima alamat di dalam web ini
export function amanLanjut(nilai) {
  if (typeof nilai !== "string" || !nilai.startsWith("/")) return "";
  try {
    const url = new URL(nilai, "http://reka.lokal");
    // "//" di depan dibaca browser sebagai alamat web lain
    return url.host === "reka.lokal" && !url.pathname.startsWith("//")
      ? url.pathname + url.search
      : "";
  } catch {
    return "";
  }
}
