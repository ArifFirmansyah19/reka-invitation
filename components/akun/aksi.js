"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { amanLanjut, berandaPeran } from "@/lib/akun";
import {
  COOKIE_AKSES,
  SITUS,
  alamatMasuk,
  ambilAkses,
  buatPkce,
  panggil,
  penyediaAktif,
  simpanSesi,
} from "@/lib/supabase";

const SANDI_MIN = 8;
const KEMBALI = `${SITUS}/auth/callback`;
const teks = (isi, nama, maks = 254) =>
  String(isi.get(nama) ?? "")
    .trim()
    .slice(0, maks);
const emailBenar = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const denganTujuan = (jalur) =>
  `${jalur}?redirect_to=${encodeURIComponent(KEMBALI)}`;

// Kata sandi tidak dipotong atau dirapikan, dipakai persis seperti diketik
const sandi = (isi) => String(isi.get("sandi") ?? "");

export async function masuk(_, isi) {
  const email = teks(isi, "email").toLowerCase();
  const nilai = { email };
  if (!emailBenar(email))
    return { nilai, galat: "Tulis email lengkap, misalnya nama@gmail.com." };
  if (!sandi(isi)) return { nilai, galat: "Kata sandi belum diisi." };

  const { data, galat } = await panggil("/token?grant_type=password", {
    isi: { email, password: sandi(isi) },
  });
  if (galat) return { nilai, galat };
  const akses = await ambilAkses(data.access_token);
  if (!akses)
    return { nilai, galat: "Data akun belum bisa dibuka. Coba lagi." };
  if (!akses.aktif)
    return { nilai, galat: "Akun ini dinonaktifkan. Hubungi admin." };
  simpanSesi(await cookies(), data);
  redirect(amanLanjut(isi.get("lanjut")) || berandaPeran(akses.peran));
}

export async function daftar(_, isi) {
  const email = teks(isi, "email").toLowerCase();
  const nilai = { email };
  if (!emailBenar(email))
    return { nilai, galat: "Tulis email lengkap, misalnya nama@gmail.com." };
  if (sandi(isi).length < SANDI_MIN)
    return { nilai, galat: `Kata sandi minimal ${SANDI_MIN} karakter.` };

  const pkce = await buatPkce(
    await cookies(),
    amanLanjut(isi.get("lanjut")),
    "daftar",
  );
  const { data, galat } = await panggil(denganTujuan("/signup"), {
    isi: { email, password: sandi(isi), ...pkce },
  });
  if (galat) return { nilai, galat };
  // Hanya terjadi kalau konfirmasi email dimatikan di Supabase
  if (data.access_token) redirect("/login?pesan=akun-jadi");
  return { nilai, terkirim: true };
}

export async function kirimUlang(_, isi) {
  const email = teks(isi, "email").toLowerCase();
  if (!emailBenar(email)) return { galat: "Emailnya belum benar." };
  const pkce = await buatPkce(
    await cookies(),
    amanLanjut(isi.get("lanjut")),
    "daftar",
  );
  const { galat } = await panggil(denganTujuan("/resend"), {
    isi: { type: "signup", email, ...pkce },
  });
  return galat ? { galat } : { terkirim: true };
}

export async function lupaSandi(_, isi) {
  const email = teks(isi, "email").toLowerCase();
  const nilai = { email };
  if (!emailBenar(email))
    return { nilai, galat: "Tulis email lengkap, misalnya nama@gmail.com." };
  const pkce = await buatPkce(await cookies(), "/reset-password");
  const { galat, kode } = await panggil(denganTujuan("/recover"), {
    isi: { email, ...pkce },
  });
  // Selain gangguan, jawabannya selalu sama. Orang lain tidak bisa mengecek
  // apakah sebuah email terdaftar di Reka.
  if (kode === "jaringan" || /rate_limit/.test(kode ?? ""))
    return { nilai, galat };
  return { nilai, terkirim: true };
}

export async function gantiSandi(_, isi) {
  if (sandi(isi).length < SANDI_MIN)
    return { galat: `Kata sandi minimal ${SANDI_MIN} karakter.` };
  const token = (await cookies()).get(COOKIE_AKSES)?.value;
  if (!token) redirect("/forgot-password?pesan=link-habis");
  const { galat } = await panggil("/user", {
    metode: "PUT",
    token,
    isi: { password: sandi(isi) },
  });
  if (galat) return { galat };
  const akses = await ambilAkses(token);
  redirect(berandaPeran(akses?.peran ?? "pengguna"));
}

const PENYEDIA = ["google"];

export async function masukPenyedia(isi) {
  const penyedia = String(isi.get("penyedia"));
  if (!PENYEDIA.includes(penyedia)) redirect("/login");
  if (!(await penyediaAktif(penyedia)))
    redirect(`/login?pesan=${penyedia}-belum`);
  const pkce = await buatPkce(await cookies(), amanLanjut(isi.get("lanjut")));
  redirect(alamatMasuk({ provider: penyedia, redirect_to: KEMBALI, ...pkce }));
}
