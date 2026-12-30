"use client";

import { useSyncExternalStore } from "react";
import { FOKUS, TAUTAN, TOMBOL_UTAMA } from "@/components/landing/gaya";

const LANGKAH = {
  iphone: [
    "Buka halaman ini di Safari.",
    "Tekan tombol Bagikan, ikon kotak dengan panah ke atas.",
    "Pilih Tambah ke Layar Utama, lalu tekan Tambah.",
  ],
  android: [
    "Buka halaman ini di Chrome.",
    "Tekan titik tiga di kanan atas.",
    "Pilih Tambahkan ke layar utama atau Instal aplikasi.",
  ],
  komputer: [
    "Untuk memasang di HP, buka alamat halaman ini dari HP-mu.",
    "Untuk memasang di komputer, buka di Chrome atau Edge, lalu tekan ikon pasang di ujung kolom alamat.",
  ],
};

function keadaan() {
  const { userAgent, maxTouchPoints } = navigator;
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone)
    return "terpasang";
  if (window.rekaPasang) return "siap";
  if (/iPhone|iPad/.test(userAgent)) return "iphone";
  // iPad terbaru mengaku sebagai Mac
  if (/Macintosh/.test(userAgent) && maxTouchPoints > 1) return "iphone";
  return /Android/.test(userAgent) ? "android" : "komputer";
}

const PERISTIWA = ["reka-pasang", "appinstalled"];
function pantau(ubah) {
  PERISTIWA.forEach((nama) => window.addEventListener(nama, ubah));
  return () =>
    PERISTIWA.forEach((nama) => window.removeEventListener(nama, ubah));
}

async function pasang() {
  const tawaran = window.rekaPasang;
  if (!tawaran) return;
  // Satu tawaran hanya bisa dipakai sekali
  window.rekaPasang = null;
  await tawaran.prompt();
  window.dispatchEvent(new Event("reka-pasang"));
}

export default function PasangAplikasi() {
  const kini = useSyncExternalStore(pantau, keadaan, () => null);
  if (!kini) return <div className="min-h-40" />;
  if (kini === "terpasang")
    return (
      <div>
        <p className="text-lg font-bold">Reka sudah terpasang.</p>
        <a href="/login" className={`${TAUTAN} ${FOKUS}`}>
          Buka akun saya
        </a>
      </div>
    );
  if (kini === "siap")
    return (
      <button
        type="button"
        onClick={pasang}
        className={`self-start ${TOMBOL_UTAMA} ${FOKUS}`}
      >
        Pasang sekarang
      </button>
    );
  return (
    <ol className="list-decimal border-t border-garis pl-6 text-lg marker:font-bold">
      {LANGKAH[kini].map((langkah) => (
        <li key={langkah} className="border-b border-garis py-3.5 pl-2">
          {langkah}
        </li>
      ))}
    </ol>
  );
}
