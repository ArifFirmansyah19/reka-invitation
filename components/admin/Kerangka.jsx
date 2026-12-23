"use client";

import {
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  MailOpen,
  Menu,
  Music,
  Palette,
  ReceiptText,
  Settings,
  ShieldCheck,
  SquarePen,
  Tag,
  Users,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Lambang } from "@/components/landing/Logo";
import { FOKUS } from "@/components/landing/gaya";
import FotoProfil from "./FotoProfil";

// pemilik: true berarti hanya terlihat oleh pemilik utama.
// Halamannya sendiri juga dikunci dengan wajibPemilik() di server.
const MENU = [
  {
    isi: [
      { href: "/admin", nama: "Ringkasan", Ikon: LayoutDashboard },
      { href: "/admin/pesanan", nama: "Pesanan", Ikon: ReceiptText },
      { href: "/admin/buat", nama: "Buat undangan", Ikon: SquarePen },
      { href: "/admin/undangan", nama: "Undangan", Ikon: MailOpen },
      { href: "/admin/invoice", nama: "Invoice", Ikon: FileText },
      { href: "/admin/pelanggan", nama: "Pelanggan", Ikon: Users },
    ],
  },
  {
    nama: "Isi website",
    isi: [
      { href: "/admin/tema", nama: "Tema", Ikon: Palette },
      { href: "/admin/musik", nama: "Musik", Ikon: Music },
    ],
  },
  {
    nama: "Khusus pemilik",
    pemilik: true,
    isi: [
      { href: "/admin/paket", nama: "Paket", Ikon: Tag },
      { href: "/admin/keuangan", nama: "Keuangan", Ikon: Wallet },
      { href: "/admin/tim", nama: "Tim admin", Ikon: ShieldCheck },
      { href: "/admin/pengaturan", nama: "Pengaturan", Ikon: Settings },
    ],
  },
];

// Menu bawah di HP
const BAWAH = [
  MENU[0].isi[0],
  MENU[0].isi[1],
  { ...MENU[0].isi[2], nama: "Buat" },
  MENU[0].isi[3],
];

const aktif = (jalur, href) =>
  href === "/admin" ? jalur === href : jalur.startsWith(href);

function Daftar({ jalur, peran, tutup }) {
  return (
    <nav aria-label="Menu admin" className="flex-1 overflow-y-auto">
      {MENU.filter((k) => !k.pemilik || peran === "pemilik").map((k, i) => (
        <div key={i} className="mb-4">
          {k.nama && <p className="px-3 pb-1.5 text-sm text-redup">{k.nama}</p>}
          {k.isi.map(({ href, nama, Ikon }) => (
            <Link
              key={href}
              href={href}
              onClick={tutup}
              aria-current={aktif(jalur, href) ? "page" : undefined}
              className={`flex min-h-10 items-center gap-3 rounded px-3 font-semibold ${FOKUS} ${
                aktif(jalur, href)
                  ? "bg-ceri text-white"
                  : "text-tinta hover:bg-kabut"
              }`}
            >
              <Ikon aria-hidden="true" size={19} strokeWidth={2} />
              {nama}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

function Kaki({ pengguna, tutup }) {
  const [keluar, setKeluar] = useState(false);
  return (
    <div className="border-t border-garis pt-4">
      <Link
        href="/admin/profil"
        onClick={tutup}
        className={`mb-1 flex items-center gap-3 rounded px-3 py-2 hover:bg-kabut ${FOKUS}`}
      >
        <FotoProfil pengguna={pengguna} className="size-10" />
        <span className="min-w-0">
          <span className="block truncate font-semibold">
            {pengguna.nama || pengguna.email}
          </span>
          <span className="block text-sm text-redup">Profil saya</span>
        </span>
      </Link>
      <Link
        href="/"
        className={`flex min-h-11 items-center gap-3 rounded px-3 font-semibold hover:bg-kabut ${FOKUS}`}
      >
        <ExternalLink aria-hidden="true" size={19} />
        Buka website
      </Link>
      <button
        type="button"
        disabled={keluar}
        onClick={async () => {
          setKeluar(true);
          const hasil = await fetch("/api/auth/logout", {
            method: "POST",
          }).catch(() => null);
          if (hasil?.ok) window.location.assign("/login");
          else setKeluar(false);
        }}
        className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded px-3 font-semibold hover:bg-kabut disabled:opacity-60 ${FOKUS}`}
      >
        <LogOut aria-hidden="true" size={19} />
        {keluar ? "Sedang keluar" : "Keluar"}
      </button>
    </div>
  );
}

const Merek = () => (
  <Link
    href="/admin"
    className={`inline-flex items-center gap-2.5 rounded text-xl font-bold tracking-[-0.03em] ${FOKUS}`}
  >
    <Lambang className="size-9" />
    Reka
  </Link>
);

export default function Kerangka({ pengguna, children }) {
  const jalur = usePathname();
  const laci = useRef(null);
  const tutup = () => laci.current?.close();

  // Kalau layar dilebarkan saat laci terbuka, menu samping sudah terlihat
  useEffect(() => {
    const lebar = window.matchMedia("(min-width: 1024px)");
    lebar.addEventListener("change", tutup);
    return () => lebar.removeEventListener("change", tutup);
  }, []);

  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-garis bg-white p-4 lg:flex">
        <div className="px-3 pt-2 pb-6">
          <Merek />
        </div>
        <Daftar jalur={jalur} peran={pengguna.peran} />
        <Kaki pengguna={pengguna} />
      </aside>

      <header className="flex h-16 items-center border-b border-garis px-5 lg:hidden">
        <Merek />
      </header>

      <main className="mx-auto w-full max-w-[1180px] px-5 pt-7 pb-28 md:px-8 lg:pt-10 lg:pb-16">
        {children}
      </main>

      <nav
        aria-label="Menu utama"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-garis bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {BAWAH.map(({ href, nama, Ikon }) => (
          <Link
            key={href}
            href={href}
            aria-current={aktif(jalur, href) ? "page" : undefined}
            className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${FOKUS} ${
              aktif(jalur, href) ? "text-ceri" : "text-redup"
            }`}
          >
            <Ikon aria-hidden="true" size={21} />
            {nama}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => laci.current?.showModal()}
          className={`flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 text-xs font-semibold text-redup ${FOKUS}`}
        >
          <Menu aria-hidden="true" size={21} />
          Lainnya
        </button>
      </nav>

      <dialog
        ref={laci}
        aria-label="Semua menu"
        onClick={(e) => e.target === e.currentTarget && tutup()}
        className="m-0 ml-auto h-dvh max-h-none w-[min(320px,86vw)] max-w-none bg-white text-tinta backdrop:bg-tinta/50"
      >
        <div className="flex h-full flex-col p-4">
          <div className="flex justify-end pb-2">
            <button
              type="button"
              onClick={tutup}
              aria-label="Tutup menu"
              className={`grid size-11 cursor-pointer place-items-center rounded hover:bg-kabut ${FOKUS}`}
            >
              <X aria-hidden="true" size={22} />
            </button>
          </div>
          <Daftar jalur={jalur} peran={pengguna.peran} tutup={tutup} />
          <Kaki pengguna={pengguna} tutup={tutup} />
        </div>
      </dialog>
    </div>
  );
}
