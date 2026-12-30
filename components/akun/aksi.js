"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { amanLanjut, berandaPeran, perluNomor, wajibMasuk } from "@/lib/akun";
import { alamatGoogle, googleLangsung } from "@/lib/google";
import { WA_SALAH, nomorWa } from "@/lib/isian";
import {
  COOKIE_AKSES,
  COOKIE_PULIH,
  SITUS,
  alamatMasuk,
  ambilAkses,
  buatPkce,
  db,
  fungsi,
  panggil,
  penyediaAktif,
  simpanSesi,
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
  simpanSesi(await cookies(), data);
  const lanjut = amanLanjut(isi.get("lanjut"));
  if (await perluNomor(akses, data.access_token))
    redirect(`/lengkapi?lanjut=${encodeURIComponent(lanjut)}`);
  redirect(lanjut || berandaPeran(akses.peran));
}

export async function daftar(_, isi) {
  const email = teks(isi, "email").toLowerCase();
  const wa = nomorWa(teks(isi, "whatsapp", 30));
  const nilai = { email, whatsapp: teks(isi, "whatsapp", 30) };
  if (!emailBenar(email))
    return { nilai, galat: "Tulis email lengkap, misalnya nama@gmail.com." };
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

const KODE_SALAH = "Kodenya salah atau sudah kedaluwarsa. Periksa lagi.";
const SERING = "Terlalu sering meminta kode. Tunggu sebentar, lalu coba lagi.";

// Langkah pertama: kirim kode ke email atau WhatsApp. Jawabannya sama untuk
// kontak yang terdaftar maupun tidak. sudah: kodenya pernah dikirim ke kontak
// itu, jadi kirim ulang yang gagal tidak menutup kolom kodenya.
export async function lupaSandi(lama, isi) {
  const hasil = await kirimKodeLupa(isi);
  const sama =
    lama?.sudah &&
    ["cara", "email", "whatsapp"].every(
      (k) => (lama.nilai[k] ?? "") === (hasil.nilai[k] ?? ""),
    );
  return {
    ...hasil,
    sudah: Boolean(hasil.terkirim || sama),
    terkirim: hasil.terkirim ? Date.now() : (sama && lama.terkirim) || 0,
  };
}

async function kirimKodeLupa(isi) {
  if (isi.get("cara") === "whatsapp") {
    const tertulis = teks(isi, "whatsapp", 30);
    const nomor = nomorWa(tertulis);
    const nilai = { cara: "whatsapp", whatsapp: tertulis };
    if (!nomor) return { nilai, ...WA_SALAH };
    const { ok, kode } = await fungsi("akun-wa", { tindakan: "kirim", nomor });
    if (ok) return { nilai, terkirim: true };
    return {
      nilai,
      galat:
        kode === "sering"
          ? SERING
          : "Kode WhatsApp belum bisa dikirim. Pakai email dulu, ya.",
    };
  }
  const email = teks(isi, "email").toLowerCase();
  const nilai = { cara: "email", email };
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
  // Biasanya karena pengirim email (SMTP) di Supabase belum diatur
  if (kode) console.error("Kode lupa sandi tidak terkirim:", kode);
  return { nilai, terkirim: true };
}

// Langkah kedua: kodenya benar, jadi boleh membuat kata sandi baru
export async function cekKode(_, isi) {
  // ke: tanda jawaban baru, supaya kotak kodenya dikosongkan
  const salah = (galat) => ({ galat, ke: Date.now() });
  const kode = teks(isi, "kode", 12).replace(/\D/g, "");
  if (!/^\d{6,8}$/.test(kode)) return salah("Tulis kodenya lengkap.");
  const nomor = nomorWa(teks(isi, "whatsapp", 30));
  let sesi;
  if (isi.get("cara") === "whatsapp") {
    const hasil = await fungsi("akun-wa", { tindakan: "pulih", nomor, kode });
    if (!hasil.sesi)
      return salah(hasil.kode === "sering" ? SERING : KODE_SALAH);
    sesi = hasil.sesi;
  } else {
    const { data, galat } = await panggil("/verify", {
      isi: {
        type: "recovery",
        email: teks(isi, "email").toLowerCase(),
        token: kode,
      },
    });
    if (galat) return salah(galat);
    sesi = data;
  }
  const akses = await ambilAkses(sesi.access_token);
  if (!akses?.aktif) return salah("Akun ini dinonaktifkan. Hubungi admin.");
  const cookie = await cookies();
  simpanSesi(cookie, sesi);
  tandaiPulih(cookie);
  redirect("/reset-password");
}

export async function gantiSandi(_, isi) {
  if (sandi(isi).length < SANDI_MIN)
    return { galat: `Kata sandi minimal ${SANDI_MIN} karakter.` };
  const cookie = await cookies();
  const token = cookie.get(COOKIE_AKSES)?.value;
  if (!token || !cookie.has(COOKIE_PULIH))
    redirect("/forgot-password?pesan=link-habis");
  const { galat } = await panggil("/user", {
    metode: "PUT",
    token,
    isi: { password: sandi(isi) },
  });
  if (galat) return { galat };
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

// Setelah masuk pertama kali, misalnya lewat Google
export async function lengkapiNomor(_, isi) {
  const { peran } = await wajibMasuk("/user");
  const { galat } = await simpanNomor(isi);
  if (galat) return { galat, nilai: { whatsapp: teks(isi, "whatsapp", 30) } };
  redirect(amanLanjut(isi.get("lanjut")) || berandaPeran(peran));
}

export async function ubahNomor(_, isi) {
  await wajibMasuk("/user");
  const { galat } = await simpanNomor(isi);
  if (galat) return { galat };
  revalidatePath("/", "layout");
  return { pesan: "Nomor WhatsApp tersimpan." };
}

const kodeSaya = async (tindakan, sisa) =>
  fungsi(
    "akun-wa",
    { tindakan, ...sisa },
    (await cookies()).get(COOKIE_AKSES)?.value,
  );

export async function kirimKodeSah() {
  await wajibMasuk("/user");
  const { ok, kode } = await kodeSaya("kirim_sah");
  if (ok) return { terkirim: true, pesan: "Kode dikirim ke WhatsApp kamu." };
  return {
    galat: kode === "sering" ? SERING : "Kode belum bisa dikirim. Coba lagi.",
  };
}

export async function sahkanNomor(_, isi) {
  await wajibMasuk("/user");
  const { ok } = await kodeSaya("sahkan", {
    kode: teks(isi, "kode", 12).replace(/\D/g, ""),
  });
  if (!ok) return { galat: KODE_SALAH };
  revalidatePath("/", "layout");
  return { pesan: "Nomormu sudah terverifikasi." };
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
