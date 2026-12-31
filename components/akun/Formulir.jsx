"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  FOKUS,
  TAUTAN,
  TAUTAN_TEKS,
  TOMBOL_UTAMA,
} from "@/components/landing/gaya";
import Halaman from "./Halaman";
import IkonGoogle from "./IkonGoogle";
import {
  daftar,
  gantiSandi,
  kirimUlang,
  lengkapiNomor,
  lupaSandi,
  masuk,
  masukPenyedia,
} from "./aksi";

const KOLOM = `min-h-13 max-lg:min-h-12 pendek:min-h-11 w-full rounded max-lg:rounded-xl border-[1.5px] border-tepi bg-white px-4 text-base autofill:shadow-[inset_0_0_0_100px_white] text-tinta ${FOKUS}`;

const PESAN = {
  "google-belum": "Masuk dengan Google belum aktif. Pakai email dulu, ya.",
  "google-gagal":
    "Masuk dengan Google belum berhasil. Coba lagi, atau pakai email.",
  "google-batal":
    "Masuk dengan Google dibatalkan. Coba lagi, atau pakai email.",
  nonaktif: "Akun ini belum bisa dibuka. Hubungi admin.",
  "email-sah": "Emailmu sudah dikonfirmasi. Silakan masuk.",
  "akun-jadi": "Akunmu sudah jadi. Silakan masuk.",
  "sesi-habis":
    "Sudah 1 jam tidak ada kegiatan, jadi kamu dikeluarkan otomatis. Silakan masuk lagi.",
  "link-habis": "Link itu sudah dipakai atau kedaluwarsa. Coba minta lagi.",
};

function Tombol({ children, menunggu }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`w-full pendek:min-h-12 disabled:cursor-wait disabled:opacity-70 ${TOMBOL_UTAMA} ${FOKUS}`}
    >
      {pending ? menunggu : children}
    </button>
  );
}

function Kotak({ children, galat = false }) {
  return (
    <p
      role={galat ? "alert" : "status"}
      className={`rounded max-lg:rounded-xl px-4 py-3 font-semibold ${galat ? "bg-ceri-muda text-ceri" : "bg-kabut"}`}
    >
      {children}
    </p>
  );
}

function Kolom({ label, ket, className = "", ...sisa }) {
  return (
    <label className="flex flex-col gap-1.5 pendek:gap-0.5 font-semibold">
      {label}
      <input {...sisa} className={`font-normal ${KOLOM} ${className}`} />
      {ket && (
        <span className="text-[15px] font-normal text-tinta/75">{ket}</span>
      )}
    </label>
  );
}

function IkonMata({ dicoret }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
      {dicoret && <path d="M4 20L20 4" />}
    </svg>
  );
}

function KolomSandi({ label = "Kata sandi", ket, samping, ...sisa }) {
  const [terlihat, setTerlihat] = useState(false);
  return (
    <div className="flex flex-col gap-1.5 pendek:gap-0.5">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="sandi" className="font-semibold">
          {label}
        </label>
        {samping}
      </div>
      <div className="relative">
        <input
          id="sandi"
          name="sandi"
          type={terlihat ? "text" : "password"}
          required
          aria-describedby={ket ? "sandi-ket" : undefined}
          className={`pr-13 ${KOLOM}`}
          {...sisa}
        />
        <button
          type="button"
          aria-pressed={terlihat}
          aria-label="Tampilkan kata sandi"
          onClick={() => setTerlihat(!terlihat)}
          className={`absolute inset-y-0 right-0 grid w-13 cursor-pointer place-items-center rounded text-redup hover:text-tinta ${FOKUS}`}
        >
          <IkonMata dicoret={!terlihat} />
        </button>
      </div>
      {ket && (
        <p id="sandi-ket" className="text-[15px] text-tinta/75">
          {ket}
        </p>
      )}
    </div>
  );
}

function TombolGoogle() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name="penyedia"
      value="google"
      disabled={pending}
      className={`inline-flex min-h-14 pendek:min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded max-lg:rounded-xl border-[1.5px] border-tepi bg-white px-4 text-lg font-bold transition-colors hover:bg-kabut disabled:cursor-wait disabled:opacity-60 ${FOKUS}`}
    >
      <IkonGoogle />
      {pending ? "Membuka Google" : "Lanjut dengan Google"}
    </button>
  );
}

function KolomWa({ ket, ...sisa }) {
  return (
    <Kolom
      label="Nomor WhatsApp"
      name="whatsapp"
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      placeholder="0812 3456 7890"
      maxLength={30}
      required
      ket={ket}
      {...sisa}
    />
  );
}

function Penyedia({ lanjut, atau }) {
  return (
    <>
      <form action={masukPenyedia}>
        <input type="hidden" name="lanjut" value={lanjut} />
        <TombolGoogle />
      </form>
      <p className="my-4 pendek:my-2.5 flex items-center gap-4 text-tinta/75 before:h-px before:flex-1 before:bg-tinta/25 after:h-px after:flex-1 after:bg-tinta/25">
        {atau}
      </p>
    </>
  );
}

const denganLanjut = (jalur, lanjut) =>
  lanjut ? `${jalur}?lanjut=${encodeURIComponent(lanjut)}` : jalur;

const Pindah = ({ tanya, href, nama }) => (
  <p className="mt-2 text-center">
    {tanya}{" "}
    <Link
      href={href}
      className={`inline-block px-1 py-2.5 ${TAUTAN_TEKS} ${FOKUS}`}
    >
      {nama}
    </Link>
  </p>
);

// google: tombolnya hanya tampil kalau masuk dengan Google sudah diaktifkan
export function FormMasuk({ lanjut, pesan, google }) {
  const [hasil, kirim] = useActionState(masuk, {});
  return (
    <Halaman
      warna="kuning"
      judul="Halo lagi!"
      ket="Masuk untuk melanjutkan undanganmu."
    >
      {PESAN[pesan] && !hasil.galat && (
        <div className="mb-4">
          <Kotak>{PESAN[pesan]}</Kotak>
        </div>
      )}
      {google && (
        <Penyedia lanjut={lanjut} atau="atau pakai email atau WhatsApp" />
      )}
      <form action={kirim} className="flex flex-col gap-4 pendek:gap-3">
        <input type="hidden" name="lanjut" value={lanjut} />
        <Kolom
          label="Email atau nomor WhatsApp"
          name="kontak"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          defaultValue={hasil.nilai?.kontak}
        />
        <KolomSandi
          autoComplete="current-password"
          samping={
            <Link
              href="/forgot-password"
              className={`-my-3 py-3 ${TAUTAN_TEKS} ${FOKUS}`}
            >
              Lupa kata sandi?
            </Link>
          }
        />
        {hasil.galat && <Kotak galat>{hasil.galat}</Kotak>}
        <Tombol menunggu="Memeriksa">Masuk</Tombol>
      </form>
      <Pindah
        tanya="Belum punya akun?"
        href={denganLanjut("/register", lanjut)}
        nama="Daftar"
      />
    </Halaman>
  );
}

function CekEmail({ email, lanjut }) {
  const [hasil, kirim] = useActionState(kirimUlang, {});
  return (
    <Halaman warna="ceri" judul="Cek emailmu.">
      <p className="text-[17px]">
        Kami mengirim link konfirmasi ke{" "}
        <strong className="wrap-anywhere">{email}</strong>. Klik linknya, lalu
        masuk dengan email dan kata sandi tadi.
      </p>
      <p className="mt-3 text-tinta/75">
        Belum masuk? Cek folder spam. Kalau email ini sudah pernah terdaftar,
        langsung masuk saja.
      </p>
      <form action={kirim} className="mt-5 flex flex-col gap-4">
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="lanjut" value={lanjut} />
        {hasil.galat && <Kotak galat>{hasil.galat}</Kotak>}
        {hasil.terkirim && <Kotak>Link baru sudah dikirim.</Kotak>}
        <Tombol menunggu="Mengirim">Kirim ulang link</Tombol>
      </form>
      <Link
        href={denganLanjut("/login", lanjut)}
        className={`mt-4 ${TAUTAN} ${FOKUS}`}
      >
        Ke halaman masuk
      </Link>
    </Halaman>
  );
}

export function FormDaftar({ lanjut, google }) {
  const [hasil, kirim] = useActionState(daftar, {});

  if (hasil.terkirim)
    return <CekEmail email={hasil.nilai.email} lanjut={lanjut} />;

  return (
    <Halaman
      warna="ceri"
      judul="Yuk, mulai!"
      ket="Daftarnya gratis. Bayar nanti, saat undangannya siap disebar."
    >
      {google && <Penyedia lanjut={lanjut} atau="atau pakai email" />}
      <form action={kirim} className="flex flex-col gap-4 pendek:gap-3">
        <input type="hidden" name="lanjut" value={lanjut} />
        <Kolom
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={hasil.nilai?.email}
        />
        <KolomWa
          defaultValue={hasil.nilai?.whatsapp}
          ket="Supaya admin mudah membantumu. Bisa dipakai masuk juga."
        />
        <KolomSandi
          autoComplete="new-password"
          minLength={8}
          ket="Bebas, minimal 8 karakter."
        />
        {hasil.galat && <Kotak galat>{hasil.galat}</Kotak>}
        <Tombol menunggu="Membuat akun">Daftar</Tombol>
        <p className="text-[15px] text-tinta/75">
          Dengan mendaftar, kamu setuju dengan{" "}
          <Link
            href="/ketentuan"
            target="_blank"
            className={`${TAUTAN_TEKS} ${FOKUS}`}
          >
            ketentuan
          </Link>{" "}
          dan{" "}
          <Link
            href="/privasi"
            target="_blank"
            className={`${TAUTAN_TEKS} ${FOKUS}`}
          >
            privasi
          </Link>{" "}
          Reka.
        </p>
      </form>
      <Pindah
        tanya="Sudah punya akun?"
        href={denganLanjut("/login", lanjut)}
        nama="Masuk"
      />
    </Halaman>
  );
}

const JEDA_KIRIM = 60;

// Hitungan mundur sebelum boleh meminta email lagi
function useJeda(mulai) {
  const [sisa, setSisa] = useState(JEDA_KIRIM);
  useEffect(() => {
    const sampai = Date.now() + JEDA_KIRIM * 1000;
    const hitung = () =>
      setSisa(Math.max(0, Math.ceil((sampai - Date.now()) / 1000)));
    hitung();
    const jam = setInterval(hitung, 500);
    return () => clearInterval(jam);
  }, [mulai]);
  return sisa;
}

export function FormLupa({ pesan, bantuan }) {
  const [hasil, kirim] = useActionState(lupaSandi, {});
  const [ulang, setUlang] = useState(null);
  const terkirim = hasil.sudah && ulang !== hasil;
  const sisa = useJeda(hasil.terkirim);
  return (
    <Halaman
      warna="biru"
      longgar
      judul={terkirim ? "Cek emailmu." : "Lupa kata sandi?"}
      ket={
        terkirim ? null : "Kami kirim link ke emailmu untuk membuat yang baru."
      }
    >
      {terkirim ? (
        <>
          <p role="status" className="text-[17px]">
            Kalau <strong className="wrap-anywhere">{hasil.nilai.email}</strong>{" "}
            terdaftar, linknya sudah kami kirim. Buka emailnya, lalu tekan
            tombol di dalamnya. Cek juga folder spam.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <form action={kirim}>
              <input type="hidden" name="email" value={hasil.nilai.email} />
              <button
                type="submit"
                disabled={sisa > 0}
                className={`tabular-nums disabled:cursor-default disabled:opacity-60 ${TAUTAN} ${FOKUS}`}
              >
                {sisa > 0 ? `Kirim ulang dalam ${sisa} detik` : "Kirim ulang"}
              </button>
            </form>
            <button
              type="button"
              onClick={() => setUlang(hasil)}
              className={`${TAUTAN} ${FOKUS}`}
            >
              Ganti email
            </button>
          </div>
          {hasil.galat && (
            <div className="mt-3">
              <Kotak galat>{hasil.galat}</Kotak>
            </div>
          )}
          {bantuan && (
            <p className="mt-4 text-[15px] text-tinta/75">
              Emailnya tidak datang?{" "}
              <a
                href={bantuan}
                target="_blank"
                rel="noopener noreferrer"
                className={`${TAUTAN_TEKS} ${FOKUS}`}
              >
                Minta bantuan admin
              </a>
            </p>
          )}
        </>
      ) : (
        <form action={kirim} className="flex flex-col gap-4 pendek:gap-3">
          {PESAN[pesan] && !hasil.galat && <Kotak>{PESAN[pesan]}</Kotak>}
          <Kolom
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={hasil.nilai?.email}
          />
          {hasil.galat && ulang !== hasil && <Kotak galat>{hasil.galat}</Kotak>}
          <Tombol menunggu="Mengirim">Kirim link</Tombol>
        </form>
      )}
      <Link href="/login" className={`mt-5 ${TAUTAN} ${FOKUS}`}>
        <ArrowLeft aria-hidden="true" size={18} />
        Kembali ke halaman masuk
      </Link>
    </Halaman>
  );
}

// Satu langkah setelah masuk pertama kali, misalnya lewat Google
export function FormNomor({ lanjut, nama }) {
  const [hasil, kirim] = useActionState(lengkapiNomor, {});
  const depan = nama?.trim().split(" ")[0] ?? "";
  const sapa = depan && depan[0].toUpperCase() + depan.slice(1);
  return (
    <Halaman
      warna="hijau"
      longgar
      judul={sapa ? `Halo, ${sapa}!` : "Satu langkah lagi."}
      ket="Tulis nomor WhatsApp kamu, supaya admin mudah membantu. Cukup sekali ini."
    >
      <form action={kirim} className="flex flex-col gap-4 pendek:gap-3">
        <input type="hidden" name="lanjut" value={lanjut} />
        <KolomWa defaultValue={hasil.nilai?.whatsapp} />
        {hasil.galat && <Kotak galat>{hasil.galat}</Kotak>}
        <Tombol menunggu="Menyimpan">Simpan dan lanjut</Tombol>
      </form>
    </Halaman>
  );
}

// kunci: dari link di email, baru dipakai saat kata sandinya disimpan. Jadi
// linknya tidak hangus kalau dibuka lebih dulu oleh pemindai email.
export function FormSandiBaru({ kunci }) {
  const [hasil, kirim] = useActionState(gantiSandi, {});
  return (
    <Halaman warna="biru" longgar judul="Buat kata sandi baru.">
      <form action={kirim} className="flex flex-col gap-4 pendek:gap-3">
        {kunci && !hasil.terbuka && (
          <input type="hidden" name="kunci" value={kunci} />
        )}
        <KolomSandi
          label="Kata sandi baru"
          autoComplete="new-password"
          minLength={8}
          ket="Bebas, minimal 8 karakter."
        />
        {hasil.galat && <Kotak galat>{hasil.galat}</Kotak>}
        <Tombol menunggu="Menyimpan">Simpan kata sandi</Tombol>
      </form>
    </Halaman>
  );
}
