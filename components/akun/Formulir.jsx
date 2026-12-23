"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { FOKUS, TAUTAN, TOMBOL_UTAMA } from "@/components/landing/gaya";
import Halaman from "./Halaman";
import IkonGoogle from "./IkonGoogle";
import {
  daftar,
  gantiSandi,
  kirimUlang,
  lupaSandi,
  masuk,
  masukPenyedia,
} from "./aksi";

const KOLOM = `min-h-13 max-lg:min-h-12 pendek:min-h-11 w-full rounded max-lg:rounded-xl border-[1.5px] border-tepi bg-white px-4 text-base autofill:shadow-[inset_0_0_0_100px_white] text-tinta ${FOKUS}`;

const PESAN = {
  "google-belum": "Masuk dengan Google belum aktif. Pakai email dulu, ya.",
  nonaktif: "Akun ini belum bisa dibuka. Hubungi admin.",
  "email-sah": "Emailmu sudah dikonfirmasi. Silakan masuk.",
  "akun-jadi": "Akunmu sudah jadi. Silakan masuk.",
  "link-habis": "Link itu sudah dipakai atau kedaluwarsa. Coba minta lagi.",
};

function Tombol({ children, menunggu }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`w-full pendek:min-h-12 disabled:cursor-wait disabled:opacity-70 max-lg:min-h-13 max-lg:bg-(--pokok) max-lg:duration-1000 max-lg:hover:bg-(--pokok) ${TOMBOL_UTAMA} ${FOKUS}`}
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

function Kolom({ label, ...sisa }) {
  return (
    <label className="flex flex-col gap-1.5 pendek:gap-0.5 font-semibold">
      {label}
      <input {...sisa} className={`font-normal ${KOLOM}`} />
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

function KolomSandi({ label = "Kata sandi", ket, ...sisa }) {
  const [terlihat, setTerlihat] = useState(false);
  return (
    <div className="flex flex-col gap-1.5 pendek:gap-0.5">
      <label htmlFor="sandi" className="font-semibold">
        {label}
      </label>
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
      className={`inline-flex min-h-14 pendek:min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded max-lg:rounded-xl border-[1.5px] border-tinta bg-white px-4 text-lg font-bold transition-colors hover:bg-kabut disabled:cursor-wait disabled:opacity-60 ${FOKUS}`}
    >
      <IkonGoogle />
      {pending ? "Membuka Google" : "Lanjut dengan Google"}
    </button>
  );
}

function Penyedia({ lanjut }) {
  return (
    <>
      <form action={masukPenyedia}>
        <input type="hidden" name="lanjut" value={lanjut} />
        <TombolGoogle />
      </form>
      <p className="my-4 pendek:my-2.5 flex items-center gap-4 text-tinta/75 before:h-px before:flex-1 before:bg-tinta/25 after:h-px after:flex-1 after:bg-tinta/25">
        atau pakai email
      </p>
    </>
  );
}

const denganLanjut = (jalur, lanjut) =>
  lanjut ? `${jalur}?lanjut=${encodeURIComponent(lanjut)}` : jalur;

export function FormMasuk({ lanjut, pesan }) {
  const [hasil, kirim] = useActionState(masuk, {});
  return (
    <Halaman
      tema="bali"
      judul="Masuk ke Reka."
      ket="Lanjut edit undanganmu, atau cek siapa saja yang akan datang."
    >
      {PESAN[pesan] && !hasil.galat && (
        <div className="mb-4">
          <Kotak>{PESAN[pesan]}</Kotak>
        </div>
      )}
      <Penyedia lanjut={lanjut} />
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
        <KolomSandi autoComplete="current-password" />
        {hasil.galat && <Kotak galat>{hasil.galat}</Kotak>}
        <Tombol menunggu="Memeriksa">Masuk</Tombol>
      </form>
      <div className="mt-3 pendek:mt-1.5 flex flex-wrap items-center justify-between gap-x-6">
        <p>
          Belum punya akun?{" "}
          <Link
            href={denganLanjut("/register", lanjut)}
            className={`${TAUTAN} ${FOKUS}`}
          >
            Daftar
          </Link>
        </p>
        <Link href="/forgot-password" className={`${TAUTAN} ${FOKUS}`}>
          Lupa kata sandi
        </Link>
      </div>
    </Halaman>
  );
}

function CekEmail({ email, lanjut }) {
  const [hasil, kirim] = useActionState(kirimUlang, {});
  return (
    <Halaman tema="bunga" judul="Cek emailmu.">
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

export function FormDaftar({ lanjut }) {
  const [hasil, kirim] = useActionState(daftar, {});

  if (hasil.terkirim)
    return <CekEmail email={hasil.nilai.email} lanjut={lanjut} />;

  return (
    <Halaman
      tema="bunga"
      judul="Buat akun dulu."
      ket="Gratis. Bayar nanti, saat undangannya siap disebar."
    >
      <Penyedia lanjut={lanjut} />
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
        <KolomSandi
          autoComplete="new-password"
          minLength={8}
          ket="Bebas, minimal 8 karakter."
        />
        {hasil.galat && <Kotak galat>{hasil.galat}</Kotak>}
        <Tombol menunggu="Membuat akun">Daftar</Tombol>
      </form>
      <p className="mt-3 pendek:mt-1.5">
        Sudah punya akun?{" "}
        <Link
          href={denganLanjut("/login", lanjut)}
          className={`${TAUTAN} ${FOKUS}`}
        >
          Masuk
        </Link>
      </p>
    </Halaman>
  );
}

export function FormLupa({ pesan }) {
  const [hasil, kirim] = useActionState(lupaSandi, {});
  return (
    <Halaman
      tema="sunyi"
      judul="Lupa kata sandi?"
      ket={
        hasil.terkirim
          ? null
          : "Tulis emailmu. Kami kirim link untuk membuat kata sandi baru."
      }
    >
      {hasil.terkirim ? (
        <p role="status" className="text-[17px]">
          Kalau <strong className="wrap-anywhere">{hasil.nilai.email}</strong>{" "}
          terdaftar, linknya sudah kami kirim. Buka di browser ini juga, dan cek
          folder spam kalau belum masuk.
        </p>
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
          {hasil.galat && <Kotak galat>{hasil.galat}</Kotak>}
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

export function FormSandiBaru() {
  const [hasil, kirim] = useActionState(gantiSandi, {});
  return (
    <Halaman tema="rimba" judul="Buat kata sandi baru.">
      <form action={kirim} className="flex flex-col gap-4 pendek:gap-3">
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
