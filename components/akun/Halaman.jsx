"use client";

import { House } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Lambang } from "@/components/landing/Logo";
import { FOKUS } from "@/components/landing/gaya";

const JEDA = 2600;

// Nama foto dan posisi wajahnya di jendela yang sempit. Tiga yang pertama tampil
// duluan, pasangannya ada tiga urutan setelahnya.
const FOTO = [
  ["kendari", "42% 40%"],
  ["bali", "50% 30%"],
  ["siger", "52% 60%"],
  ["bunga", "42% 12%"],
  ["santai", "62% 10%"],
  ["rimba", "62% 70%"],
];
const LATAR = {
  kuning: "bg-kuning",
  ceri: "bg-ceri-lembut",
  hijau: "bg-hijau-lembut",
  biru: "bg-biru-lembut",
};

// Gambar baru muncul di atas yang lama, jadi tidak ada kedipan di tengahnya
const GANTI = {
  initial: { opacity: 0, zIndex: 1 },
  animate: { opacity: 1, zIndex: 1, transition: { duration: 0.9 } },
  exit: { opacity: 0, zIndex: 0, transition: { delay: 0.9, duration: 0.1 } },
};

// Bergiliran, satu jendela menukar fotonya dengan jendela pasangannya
function useTukar() {
  const [langkah, setLangkah] = useState(0);
  const tanpaGerak = useReducedMotion();
  useEffect(() => {
    if (tanpaGerak) return;
    const jeda = setInterval(() => {
      if (!document.hidden) setLangkah((n) => (n + 1) % 6);
    }, JEDA);
    return () => clearInterval(jeda);
  }, [tanpaGerak]);
  return (i) => Math.floor((langkah + 2 - i) / 3) % 2;
}

function Jendela({ urutan, tunda, className }) {
  const [nama, posisi] = FOTO[urutan];
  return (
    <div
      className={`relative min-w-0 flex-1 overflow-hidden rounded-t-full bg-white/60 [animation-fill-mode:backwards] motion-safe:animate-tumbuh ${className}`}
      style={{ animationDelay: `${tunda}ms` }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={nama}
          {...GANTI}
          className="absolute inset-0"
          style={{ background: `url("/foto/${nama}.webp") ${posisi} / cover` }}
        />
      </AnimatePresence>
    </div>
  );
}

// Satu baris berisi tiga jendela lengkung, yang tengah lebih tinggi
function Deret({ tukar, bawah = false, className = "" }) {
  return (
    <div className={`flex min-h-0 items-end gap-2.5 lg:gap-4 ${className}`}>
      {[0, 1, 2].map((i) => (
        <Jendela
          key={i}
          urutan={(i + (bawah ? 3 : 0) + tukar(i) * 3) % 6}
          tunda={(bawah ? 240 : 0) + i * 90}
          className={i === 1 ? "h-full" : "h-[86%]"}
        />
      ))}
    </div>
  );
}

// Kerangka halaman masuk, daftar, isi nomor, dan lupa sandi. Fotonya berdiri di
// atas tepi formulir, terpisah dari logo dan tombol. Laptop: formulir di kiri,
// jendelanya di kanan. longgar: formulirnya pendek, jadi HP mendapat dua baris.
export default function Halaman({
  warna = "kuning",
  longgar = false,
  judul,
  ket,
  children,
}) {
  const tukar = useTukar();
  const latar = LATAR[warna];
  return (
    <div className="min-h-dvh leading-[1.55] lg:grid lg:grid-cols-[1.1fr_1fr]">
      <div className="flex min-h-dvh flex-col lg:px-15 lg:py-4 lg:pendek:py-3">
        <div
          className={`flex flex-1 flex-col px-5 md:px-10 lg:block lg:flex-none lg:bg-transparent! lg:px-0 ${latar}`}
        >
          <header className="flex items-center justify-between py-3.5 lg:p-0">
            <Link
              href="/"
              aria-label="Reka Invitation, beranda"
              className={`inline-flex items-center gap-2.5 text-[26px] font-extrabold tracking-[-0.04em] ${FOKUS}`}
            >
              <Lambang className="size-10 rounded-[11px]" />
              Reka
            </Link>
            <Link
              href="/"
              className={`inline-flex min-h-11 items-center gap-2 rounded bg-white px-4 font-bold text-tinta transition-colors hover:bg-kabut max-lg:rounded-xl lg:bg-tinta/8 lg:hover:bg-tinta lg:hover:text-white ${FOKUS}`}
            >
              <House aria-hidden="true" size={18} />
              Home
            </Link>
          </header>
          <div
            aria-hidden="true"
            className="relative mx-auto min-h-34 w-full max-w-130 flex-1 @container lg:hidden"
          >
            <div className="absolute inset-0 flex flex-col justify-end gap-2.5 pt-1">
              <Deret
                tukar={tukar}
                bawah
                className={`hidden flex-1 ${longgar ? "[@media(min-height:740px)]:flex" : ""}`}
              />
              <Deret tukar={tukar} className="max-h-[80cqw] flex-1" />
            </div>
          </div>
        </div>

        <main className="mx-auto w-full bg-white px-5 pt-5.5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:max-w-130 md:px-8 lg:flex lg:max-w-115 lg:flex-1 lg:flex-col lg:justify-center lg:bg-transparent lg:px-0 lg:py-4 lg:pendek:py-0">
          <h1 className="text-[34px] leading-[1.05] font-extrabold tracking-[-0.045em] lg:text-[clamp(40px,4.2vw,60px)] lg:pendek:text-[38px]">
            {judul}
          </h1>
          {ket && (
            <p className="mt-1.5 text-pretty text-redup lg:mt-2 lg:text-[17px] lg:pendek:mt-1 lg:pendek:text-base">
              {ket}
            </p>
          )}
          <div className="mt-4 lg:mt-6 lg:pendek:mt-3">{children}</div>
        </main>
      </div>

      <div
        aria-hidden="true"
        className={`sticky top-0 hidden h-dvh px-[8%] pt-[7dvh] lg:block ${latar}`}
      >
        <div className="mx-auto flex h-full max-w-170 flex-col gap-4">
          <Deret tukar={tukar} bawah className="flex-1" />
          <Deret tukar={tukar} className="flex-1" />
        </div>
      </div>
    </div>
  );
}
