"use client";

import {
  Camera,
  Cat,
  CircleQuestionMark,
  House,
  Languages,
  LayoutGrid,
  ListChecks,
  Menu,
  PencilLine,
  Tag,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useKata } from "@/lib/bahasa";
import { Lambang } from "./Logo";
import { FOKUS, WADAH } from "./gaya";
import { panasiSuara } from "@/lib/oyen/bicara";

const menuAtas = (kata, depan) => [
  { href: "/tema", label: kata("Tema", "Themes"), Ikon: LayoutGrid },
  { href: `${depan}#coba`, label: kata("Coba demo", "Demo"), Ikon: PencilLine },
  {
    href: "/cara-pesan",
    label: kata("Cara pesan", "How it works"),
    Ikon: ListChecks,
  },
  { href: `${depan}#booth`, label: "RekaBooth", Ikon: Camera },
  { href: `${depan}#harga`, label: kata("Harga", "Pricing"), Ikon: Tag },
  {
    href: "/bantuan",
    label: kata("Bantuan", "Help"),
    Ikon: CircleQuestionMark,
  },
];
const BERANDA = { href: "/", label: "Home", Ikon: House };

// Di laptop hanya Home yang memakai ikon, di menu HP semuanya.
// Menu atas semua halaman umum. Selalu menempel di atas saat halaman digulir.
// warna diisi halaman depan: selama bagian paling atas (data-hero) terlihat,
// menunya memakai warna itu tanpa garis batas. Setelah lewat, jadi putih.
// Jarak gulir ke #bagian diatur di globals.css lewat data-kepala.
// Tombol Mode tutor: di halaman depan langsung mulai, dari halaman lain pindah ke
// halaman depan dulu.
export const mulaiTutor = () => {
  panasiSuara();
  window.dispatchEvent(new Event("reka:tutor"));
};

export default function Kepala({ warna }) {
  const kata = useKata();
  const alamat = usePathname();
  const depan = kata("/", "/en");
  const MENU = menuAtas(kata, depan);
  // Halaman depan ada dua bahasa, yang lain masih bahasa Indonesia
  const diDepan = alamat === "/" || alamat === "/en";
  // Di halaman depan sendiri tidak perlu tombol Home
  const TUTOR = {
    href: `${depan}?tutor=1`,
    label: kata("Mode tutor", "Guided tour"),
    Ikon: Cat,
  };
  const menu = diDepan ? MENU : [BERANDA, ...MENU];
  const tekanTutor = (e) => {
    tutup();
    if (!diDepan) return;
    e.preventDefault();
    mulaiTutor();
  };
  const [buka, setBuka] = useState(false);
  const [diAtas, setDiAtas] = useState(true);
  // Halaman ini sama untuk semua orang, jadi tanda sudah masuk dibaca di
  // browser. Tombolnya tetap ke /login, yang meneruskan sesuai akunnya.
  const [masuk, setMasuk] = useState(false);
  useEffect(
    () => setMasuk(/(?:^|; )reka-akun=/.test(document.cookie)),
    [alamat],
  );
  const menyatu = Boolean(warna) && diAtas && !buka;
  const tutup = () => setBuka(false);
  const kini = (href) =>
    alamat === href || alamat.startsWith(`${href}/`) ? "page" : undefined;

  useEffect(() => {
    const hero = document.querySelector("[data-hero]");
    if (!warna || !hero) return;
    const pantau = new IntersectionObserver(
      ([e]) => setDiAtas(e.isIntersecting),
      { rootMargin: "-66px 0px 0px 0px" },
    );
    pantau.observe(hero);
    return () => pantau.disconnect();
  }, [warna]);

  useEffect(() => {
    if (!buka) return;
    const tekan = (e) => e.key === "Escape" && setBuka(false);
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [buka]);

  return (
    <header
      data-kepala
      className={`sticky top-0 z-40 transition-colors ease-in-out ${warna ? "" : "border-b border-tinta/15"} ${menyatu ? "text-white duration-1000" : "bg-white text-tinta duration-300"}`}
      style={menyatu ? { backgroundColor: warna } : undefined}
    >
      <div
        className={`${WADAH} flex h-16 items-center gap-6 max-[359px]:gap-3 lg:gap-8`}
      >
        <Link
          href={depan}
          onClick={tutup}
          aria-label={kata("Reka Invitation, beranda", "Reka Invitation, home")}
          className={`mr-auto inline-flex items-center gap-2.5 text-2xl font-extrabold tracking-[-0.04em] ${FOKUS}`}
        >
          <Lambang
            className={`size-9 rounded-[10px] ${menyatu ? "ring-[1.5px] ring-white/70" : ""}`}
          />
          Reka
        </Link>
        <nav
          aria-label={kata("Menu utama", "Main menu")}
          className="hidden gap-5 lg:flex xl:gap-8"
        >
          {menu.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={kini(m.href)}
              className={`inline-flex min-h-11 items-center gap-2 font-medium whitespace-nowrap transition-colors ${menyatu ? "hover:text-white/75" : "hover:text-ceri"} aria-[current=page]:font-bold aria-[current=page]:text-ceri ${FOKUS}`}
            >
              {m.href === "/" && <m.Ikon aria-hidden="true" size={19} />}
              {m.label}
            </Link>
          ))}
          <Link
            href={TUTOR.href}
            onClick={tekanTutor}
            className={`inline-flex min-h-11 items-center gap-2 font-medium whitespace-nowrap transition-colors max-xl:hidden ${menyatu ? "hover:text-white/75" : "hover:text-ceri"} ${FOKUS}`}
          >
            <Cat aria-hidden="true" size={20} />
            {kata("Tutor", "Tour")}
          </Link>
        </nav>
        {diDepan && (
          <Link
            href={kata("/en", "/")}
            hrefLang={kata("en", "id")}
            lang={kata("en", "id")}
            aria-label={kata("Read in English", "Baca dalam bahasa Indonesia")}
            title={kata("English", "Bahasa Indonesia")}
            onClick={tutup}
            className={`-mr-2 inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 font-bold transition-colors lg:-mx-2 ${menyatu ? "hover:text-white/75" : "hover:text-ceri"} ${FOKUS}`}
          >
            <Languages aria-hidden="true" size={19} />
            {kata("EN", "ID")}
          </Link>
        )}
        <Link
          href="/login"
          className={`inline-flex min-h-11 items-center rounded max-lg:rounded-xl px-5 font-bold transition-colors max-[359px]:px-3.5 ${menyatu ? "bg-white text-tinta hover:bg-white/85" : "bg-tinta text-white hover:bg-tinta/85"} ${FOKUS}`}
        >
          {masuk ? kata("Akun saya", "My account") : kata("Masuk", "Log in")}
        </Link>
        <button
          type="button"
          aria-expanded={buka}
          aria-controls="menu-hp"
          aria-label={
            buka
              ? kata("Tutup menu", "Close menu")
              : kata("Buka menu", "Open menu")
          }
          onClick={() => setBuka(!buka)}
          className={`-mr-2.5 -ml-3 grid size-11 cursor-pointer place-items-center lg:hidden ${FOKUS}`}
        >
          {buka ? (
            <X aria-hidden="true" size={26} />
          ) : (
            <Menu aria-hidden="true" size={26} />
          )}
        </button>
      </div>
      {buka && (
        <>
          <div
            aria-hidden="true"
            onClick={tutup}
            className="absolute inset-x-0 top-full h-dvh bg-tinta/40 lg:hidden"
          />
          <nav
            id="menu-hp"
            aria-label={kata("Menu utama", "Main menu")}
            className="absolute inset-x-0 top-full border-t border-tinta/15 bg-white px-5 py-2 lg:hidden"
          >
            {[TUTOR, ...menu].map((m) => (
              <Link
                key={m.href}
                href={m.href}
                onClick={m === TUTOR ? tekanTutor : tutup}
                aria-current={kini(m.href)}
                className={`flex min-h-13 items-center gap-3 text-lg font-semibold aria-[current=page]:text-ceri ${FOKUS}`}
              >
                <m.Ikon aria-hidden="true" size={21} />
                {m.label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </header>
  );
}
