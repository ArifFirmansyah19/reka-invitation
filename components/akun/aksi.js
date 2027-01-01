"use server";

import { cekEmail } from "@/lib/cekEmail";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { amanLanjut, berandaPeran, perluNomor, wajibMasuk } from "@/lib/akun";
import { alamatGoogle, ambilCalon, googleLangsung } from "@/lib/google";
import { WA_SALAH, nomorWa } from "@/lib/isian";
import {
  COOKIE_AKSES,
  COOKIE_CALON,
  COOKIE_KODE,
  COOKIE_PULIH,
  SITUS,
  alamatMasuk,
  ambilAkses,
  buatPkce,
  db,
  fungsi,
  hapusSesi,
  panggil,
  penyediaAktif,
  mulaiSesi,
  tandaiKode,
  tandaiPulih,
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

const GALAT_WA = {
  salah: "Nomor atau kata sandi salah.",
  sering: "Terlalu banyak percobaan. Tunggu 15 menit, atau masuk pakai email.",
};

// Pencarian pemilik nomor dilakukan di Supabase, jadi emailnya tidak pernah
// sampai ke sini kalau kata sandinya salah
async function masukWa(nomor, kataSandi) {
  const { sesi, kode } = await fungsi("akun-wa", {
    tindakan: "masuk",
    nomor,
    sandi: kataSandi,
  });
  return sesi
    ? { data: sesi }
    : { galat: GALAT_WA[kode] ?? "Server akun tidak menjawab. Coba lagi." };
}

export async function masuk(_, isi) {
  const kontak = teks(isi, "kontak").toLowerCase();
  const nilai = { kontak };
  const pakaiEmail = kontak.includes("@");
  const nomor = !pakaiEmail && nomorWa(kontak);
  if (pakaiEmail ? !emailBenar(kontak) : !nomor)
    return {
      nilai,
      galat:
        "Tulis email lengkap atau nomor WhatsApp, misalnya 0812 3456 7890.",
    };
  if (!sandi(isi)) return { nilai, galat: "Kata sandi belum diisi." };

  const { data, galat } = pakaiEmail
    ? await panggil("/token?grant_type=password", {
        isi: { email: kontak, password: sandi(isi) },
      })
    : await masukWa(nomor, sandi(isi));
  if (galat) return { nilai, galat };
  const akses = await ambilAkses(data.access_token);
  if (!akses)
    return { nilai, galat: "Data akun belum bisa dibuka. Coba lagi." };
  if (!akses.aktif)
    return { nilai, galat: "Akun ini dinonaktifkan. Hubungi admin." };
  mulaiSesi(await cookies(), data);
  const lanjut = amanLanjut(isi.get("lanjut"));
  if (await perluNomor(akses, data.access_token))
    redirect(`/lengkapi?lanjut=${encodeURIComponent(lanjut)}`);
  redirect(lanjut || berandaPeran(akses.peran));
}

export async function daftar(_, isi) {
  const email = teks(isi, "email").toLowerCase();
  const wa = nomorWa(teks(isi, "whatsapp", 30));
  const nilai = { email, whatsapp: teks(isi, "whatsapp", 30) };
  const salah = await cekEmail(email);
  if (salah) return { nilai, galat: salah };
  if (!wa) return { nilai, ...WA_SALAH };
  if (sandi(isi).length < SANDI_MIN)
    return { nilai, galat: `Kata sandi minimal ${SANDI_MIN} karakter.` };

  const pkce = await buatPkce(
    await cookies(),
    amanLanjut(isi.get("lanjut")),
    "daftar",
  );
  const { data, galat } = await panggil(denganTujuan("/signup"), {
    isi: { email, password: sandi(isi), data: { whatsapp: wa }, ...pkce },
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

const JEDA_PENUH = 15 * 60;

// Kirim kode ke email. Jawabannya sama untuk email yang terdaftar maupun tidak.
// sudah: kodenya pernah dikirim ke email itu, jadi kirim ulang yang gagal tidak
// kembali ke isian awal.
export async function lupaSandi(lama, isi) {
  const email = teks(isi, "email").toLowerCase();
  const nilai = { email };
  if (!emailBenar(email))
    return { nilai, galat: "Tulis email lengkap, misalnya nama@gmail.com." };
  // Sekali kirim ditambah 3 kali kirim ulang, lalu jeda 15 menit. Berlaku juga
  // untuk email yang tidak terdaftar, jadi tidak membocorkan apa pun.
  const sama = Boolean(lama?.sudah && lama.nilai.email === email);
  const { data: izin } = await db("rpc/izin_kode_reset", {
    metode: "POST",
    isi: { p_email: email },
  });
  if (!izin)
    return { ...(sama && lama), nilai, galat: "Belum terkirim. Coba lagi." };
  if (!izin.boleh)
    return {
      nilai,
      sudah: sama,
      terkirim: sama ? lama.terkirim : 0,
      tunggu: izin.tunggu,
      dihitung: Date.now(),
    };
  const { galat, kode } = await panggil("/recover", { isi: { email } });
  // Selain gangguan, jawabannya selalu sama. Orang lain tidak bisa mengecek
  // apakah sebuah email terdaftar di Reka.
  if (kode === "jaringan" || /rate_limit/.test(kode ?? "")) {
    const sudah = Boolean(lama?.sudah && lama.nilai.email === email);
    return { nilai, galat, sudah, terkirim: sudah ? lama.terkirim : 0 };
  }
  // Biasanya karena pengirim email (SMTP) di Supabase belum diatur
  if (kode) console.error("Email lupa sandi tidak terkirim:", kode);
  tandaiKode(await cookies(), email);
  const kini = Date.now();
  return {
    nilai,
    sudah: true,
    terkirim: kini,
    sisaUlang: izin.sisa,
    tunggu: izin.sisa ? 0 : JEDA_PENUH,
    dihitung: kini,
  };
}

// Kode dari email ditukar dengan sesi sebentar, lalu kata sandinya dibuat di
// halaman berikutnya
export async function periksaKode(_, isi) {
  const email = teks(isi, "email").toLowerCase();
  const kodeEmail = teks(isi, "kode", 30).replace(/\D/g, "");
  if (!emailBenar(email)) redirect("/forgot-password");
  if (!/^\d{6}$/.test(kodeEmail))
    return { galat: "Kodenya 6 angka. Periksa lagi, ya." };
  const cookie = await cookies();
  if (cookie.get(COOKIE_KODE)?.value !== email)
    return { galat: "Waktunya sudah habis. Minta kode baru, ya." };
  const { data, galat } = await panggil("/verify", {
    isi: { type: "recovery", email, token: kodeEmail },
  });
  if (galat || !data?.access_token)
    return { galat: galat ?? "Kodenya belum bisa diperiksa. Coba lagi." };
  const akses = await ambilAkses(data.access_token);
  if (!akses?.aktif) redirect("/login?pesan=nonaktif");
  cookie.delete(COOKIE_KODE);
  mulaiSesi(cookie, data);
  tandaiPulih(cookie);
  redirect("/reset-password");
}

const LINK_HABIS = "/forgot-password?pesan=link-habis";

// terbuka: link dari email sudah terpakai, tinggal kata sandinya
export async function gantiSandi(lama, isi) {
  if (sandi(isi).length < SANDI_MIN)
    return {
      ...lama,
      galat: `Kata sandi minimal ${SANDI_MIN} karakter.`,
    };
  const cookie = await cookies();
  const kunci = teks(isi, "kunci", 200);
  let token;
  if (kunci) {
    const { data, kode } = await panggil("/verify", {
      isi: { type: "recovery", token_hash: kunci },
    });
    if (kode === "jaringan" || /rate_limit/.test(kode ?? ""))
      return { galat: "Belum berhasil. Tunggu sebentar, lalu coba lagi." };
    if (!data?.access_token) redirect(LINK_HABIS);
    const akses = await ambilAkses(data.access_token);
    if (!akses?.aktif) redirect("/login?pesan=nonaktif");
    // Linknya sudah terpakai. Kalau kata sandinya ditolak, percobaan
    // berikutnya memakai cookie ini.
    mulaiSesi(cookie, data);
    tandaiPulih(cookie);
    token = data.access_token;
  } else {
    token = cookie.get(COOKIE_AKSES)?.value;
    if (!token || !cookie.has(COOKIE_PULIH)) redirect(LINK_HABIS);
  }
  const { galat } = await panggil("/user", {
    metode: "PUT",
    token,
    isi: { password: sandi(isi) },
  });
  if (galat) return { galat, terbuka: true };
  cookie.delete(COOKIE_PULIH);
  // Siapa pun yang masih masuk dengan kata sandi lama dikeluarkan
  await panggil("/logout?scope=others", { token });
  const akses = await ambilAkses(token);
  redirect(berandaPeran(akses?.peran ?? "pengguna"));
}

const GALAT_NOMOR = {
  terpakai:
    "Nomor ini sudah dipakai akun lain. Pakai nomor lain, atau hubungi admin.",
  sering: "Nomornya sudah terlalu sering diganti hari ini. Coba lagi besok.",
};

async function simpanNomor(isi) {
  const nomor = nomorWa(teks(isi, "whatsapp", 30));
  if (!nomor) return WA_SALAH;
  const { data } = await db("rpc/simpan_whatsapp", {
    metode: "POST",
    isi: { p_nomor: nomor },
    token: (await cookies()).get(COOKIE_AKSES)?.value,
  });
  return data === "ok"
    ? {}
    : { galat: GALAT_NOMOR[data] ?? "Belum tersimpan. Coba lagi." };
}

// Akun Google baru dibuat sekaligus dengan nomornya
async function daftarGoogle(cookie, calon, isi) {
  const nomor = nomorWa(teks(isi, "whatsapp", 30));
  if (!nomor) return WA_SALAH;
  const { sesi, kode } = await fungsi("akun-google", {
    tindakan: "buat",
    pengenal: calon.pengenal,
    nonce: calon.nonce,
    nomor,
  });
  if (sesi) {
    mulaiSesi(cookie, sesi);
    return {};
  }
  // Akunnya keburu dibuat dari perangkat lain, atau waktunya habis
  if (["habis", "salah", "ada"].includes(kode)) {
    cookie.delete(COOKIE_CALON);
    redirect("/login?pesan=google-habis");
  }
  return { galat: GALAT_NOMOR[kode] ?? "Belum tersimpan. Coba lagi." };
}

// Setelah masuk pertama kali, misalnya lewat Google
export async function lengkapiNomor(_, isi) {
  const cookie = await cookies();
  const calon = ambilCalon(cookie);
  if (calon) {
    const { galat } = await daftarGoogle(cookie, calon, isi);
    if (galat) return { galat, nilai: { whatsapp: teks(isi, "whatsapp", 30) } };
    redirect(amanLanjut(isi.get("lanjut")) || "/user");
  }
  const { peran } = await wajibMasuk("/user");
  const { galat } = await simpanNomor(isi);
  if (galat) return { galat, nilai: { whatsapp: teks(isi, "whatsapp", 30) } };
  redirect(amanLanjut(isi.get("lanjut")) || berandaPeran(peran));
}

// Salah pilih akun Google: kembali ke halaman masuk
export async function pakaiAkunLain() {
  const cookie = await cookies();
  const token = cookie.get(COOKIE_AKSES)?.value;
  if (token) await panggil("/logout?scope=local", { token });
  cookie.delete(COOKIE_CALON);
  hapusSesi(cookie);
  redirect("/login");
}

export async function ubahNomor(_, isi) {
  await wajibMasuk("/user");
  const { galat } = await simpanNomor(isi);
  if (galat) return { galat };
  revalidatePath("/", "layout");
  return { pesan: "Nomor WhatsApp tersimpan." };
}

const PENYEDIA = ["google"];

export async function masukPenyedia(isi) {
  const penyedia = String(isi.get("penyedia"));
  if (!PENYEDIA.includes(penyedia)) redirect("/login");
  if (!(await penyediaAktif(penyedia)))
    redirect(`/login?pesan=${penyedia}-belum`);
  const lanjut = amanLanjut(isi.get("lanjut"));
  if (googleLangsung) redirect(await alamatGoogle(await cookies(), lanjut));
  const pkce = await buatPkce(await cookies(), lanjut);
  redirect(alamatMasuk({ provider: penyedia, redirect_to: KEMBALI, ...pkce }));
}
