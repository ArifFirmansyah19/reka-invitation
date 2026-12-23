"use client";

import {
  Camera,
  CircleQuestionMark,
  House,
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
import { Lambang } from "./Logo";
import { FOKUS, WADAH } from "./gaya";

const MENU = [
  { href: "/tema", label: "Tema", Ikon: LayoutGrid },
  { href: "/#coba", label: "Coba demo", Ikon: PencilLine },
  { href: "/#cara", label: "Cara pesan", Ikon: ListChecks },
  { href: "/#booth", label: "RekaBooth", Ikon: Camera },
  { href: "/#harga", label: "Harga", Ikon: Tag },
  { href: "/bantuan", label: "Bantuan", Ikon: CircleQuestionMark },
];
const BERANDA = { href: "/", label: "Home", Ikon: House };

// Di laptop hanya Home yang memakai ikon, di menu HP semuanya.
// Menu atas semua halaman umum. Selalu menempel di atas saat halaman digulir.
// warna diisi halaman depan: selama bagian paling atas (data-hero) terlihat,
// menunya memakai warna itu tanpa garis batas. Setelah lewat, jadi putih.
// Jarak gulir ke #bagian diatur di globals.css lewat data-kepala.
export default function Kepala({ warna }) {
  const alamat = usePathname();
  // Di halaman depan sendiri tidak perlu tombol Home
  const menu = alamat === "/" ? MENU : [BERANDA, ...MENU];
  const [buka, setBuka] = useState(false);
  const [diAtas, setDiAtas] = useState(true);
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
      <div className={`${WADAH} flex h-16 items-center gap-6 lg:gap-8`}>
        <Link
          href="/"
          onClick={tutup}
          aria-label="Reka Invitation, beranda"
          className={`mr-auto inline-flex items-center gap-2.5 text-2xl font-extrabold tracking-[-0.04em] ${FOKUS}`}
        >
          <Lambang
            className={`size-9 rounded-[10px] ${menyatu ? "ring-[1.5px] ring-white/70" : ""}`}
          />
          Reka
        </Link>
        <nav aria-label="Menu utama" className="hidden gap-5 lg:flex xl:gap-8">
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
        </nav>
        <Link
          href="/login"
          className={`inline-flex min-h-11 items-center rounded max-lg:rounded-xl px-5 font-bold transition-colors ${menyatu ? "bg-white text-tinta hover:bg-white/85" : "bg-tinta text-white hover:bg-tinta/85"} ${FOKUS}`}
        >
          Masuk
        </Link>
        <button
          type="button"
          aria-expanded={buka}
          aria-controls="menu-hp"
          aria-label={buka ? "Tutup menu" : "Buka menu"}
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
            aria-label="Menu utama"
            className="absolute inset-x-0 top-full border-t border-tinta/15 bg-white px-5 py-2 lg:hidden"
          >
            {menu.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                onClick={tutup}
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
