"use client";

import { House } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Kelopak from "@/components/landing/Kelopak";
import { Lambang } from "@/components/landing/Logo";
import Sampul from "@/components/landing/Sampul";
import { FOKUS } from "@/components/landing/gaya";
import { TANGGAL_CONTOH } from "@/lib/tanggal";
import { TEMA } from "@/lib/tema";

const JEDA = 6000;

// Di HP formulirnya putih. Judul, tombol, dan bagian bawah foto memakai hijau
// atau hitam, dipilih yang paling cocok dengan fotonya.
const HIJAU = "var(--color-hijau-gelap)";
const HITAM = "var(--color-tinta)";
const WARNA = {
  bali: HIJAU,
  bunga: HITAM,
  rimba: HIJAU,
  rilis: HITAM,
  siger: HIJAU,
  sunyi: HITAM,
};
const GADING = "#F4EBD9";

// Satu tema untuk tiap foto, supaya tidak ada foto yang muncul dua kali
const GILIRAN = ["bali", "bunga", "rimba", "rilis", "siger", "sunyi"];

// Gambar baru muncul di atas yang lama, jadi tidak ada kedipan di tengahnya
const GANTI = {
  initial: { opacity: 0, zIndex: 1 },
  animate: { opacity: 1, zIndex: 1, transition: { duration: 1.1 } },
  exit: { opacity: 0, zIndex: 0, transition: { delay: 1.1, duration: 0.1 } },
};

function useGiliran(idAwal) {
  const [urutan, setUrutan] = useState(() =>
    Math.max(0, GILIRAN.indexOf(idAwal)),
  );
  const tanpaGerak = useReducedMotion();
  useEffect(() => {
    if (tanpaGerak) return;
    const jeda = setInterval(() => {
      if (!document.hidden) setUrutan((n) => (n + 1) % GILIRAN.length);
    }, JEDA);
    return () => clearInterval(jeda);
  }, [tanpaGerak]);
  return TEMA.findIndex((t) => t.id === GILIRAN[urutan]);
}

// Kerangka halaman masuk, daftar, dan lupa sandi. Laptop: formulir di kiri,
// undangan di kanan. HP: foto di atas, formulir di bawahnya. Fotonya berganti
// tiap beberapa detik.
export default function Halaman({
  tema: idTema,
  wanita = "Naya",
  pria = "Raka",
  judul,
  ket,
  children,
}) {
  const posisi = useGiliran(idTema);
  const tema = TEMA[posisi];
  const belakang = TEMA[(posisi + 3) % TEMA.length];
  const pasangan = { wanita, pria, tanggal: TANGGAL_CONTOH };
  const foto = tema.foto.split(" ")[0];

  return (
    <div
      className="min-h-dvh leading-[1.55] lg:grid lg:grid-cols-[1.1fr_1fr]"
      style={{ "--pokok": WARNA[tema.id] }}
    >
      <div className="flex min-h-dvh flex-col bg-(--pokok) max-lg:transition-colors max-lg:duration-1000 lg:bg-transparent lg:px-15 lg:py-4 lg:pendek:py-3">
        <div className="relative flex min-h-58 max-lg:pendek:min-h-44 flex-1 flex-col justify-between lg:block lg:min-h-0 lg:flex-none">
          {/* Foto menjorok sedikit ke bawah lengkungan formulir */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -bottom-8 overflow-hidden lg:hidden"
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={tema.id}
                {...GANTI}
                className="absolute inset-0"
                style={{ background: `${foto} ${tema.wajah} / cover` }}
              />
            </AnimatePresence>
            <div className="absolute inset-0 z-2 bg-linear-to-b from-black/45 via-transparent via-28% to-transparent" />
            <div className="absolute inset-x-0 bottom-0 z-2 h-32 bg-linear-to-t from-(--pokok) from-25% to-transparent max-lg:transition-colors max-lg:duration-1000" />
            <div className="absolute inset-0 z-3">
              <Kelopak warna={tema.kelopak ?? GADING} />
            </div>
          </div>

          <header className="relative z-4 flex items-center justify-between px-5 py-4 text-white md:px-10 lg:p-0 lg:text-tinta">
            <Link
              href="/"
              aria-label="Reka Invitation, beranda"
              className={`inline-flex items-center gap-2.5 text-[26px] font-extrabold tracking-[-0.04em] ${FOKUS}`}
            >
              <Lambang className="size-10 rounded-[11px] ring-[1.5px] ring-white/70 lg:ring-0" />
              Reka
            </Link>
            <Link
              href="/"
              className={`inline-flex min-h-11 items-center gap-2 rounded max-lg:rounded-xl bg-white px-4 font-bold text-tinta transition-colors hover:bg-kabut lg:bg-tinta/8 lg:hover:bg-tinta lg:hover:text-white ${FOKUS}`}
            >
              <House aria-hidden="true" size={18} />
              Home
            </Link>
          </header>

          <p
            aria-hidden="true"
            className="relative z-4 px-5 pb-2 text-center text-[32px] leading-[1.2] lg:hidden"
            style={{ fontFamily: tema.font, color: GADING }}
          >
            {wanita} &amp; {pria}
          </p>
        </div>

        <main className="relative z-5 mx-auto w-full rounded-t-[28px] bg-white px-5 pt-6 pb-5 md:mb-10 md:max-w-130 md:rounded-[28px] md:px-8 lg:mb-0 lg:flex lg:max-w-115 lg:flex-1 lg:flex-col lg:justify-center lg:rounded-none lg:bg-transparent lg:px-0 lg:py-4 lg:pendek:py-0">
          <h1 className="text-[34px] leading-[1.05] font-extrabold tracking-[-0.045em] max-lg:transition-colors max-lg:duration-1000 max-lg:text-(--pokok) lg:text-[clamp(40px,4.2vw,60px)] lg:pendek:text-[38px]">
            {judul}
          </h1>
          {ket && (
            <p className="mt-2 hidden text-tinta/75 lg:block lg:text-[17px] pendek:mt-1 pendek:text-base">
              {ket}
            </p>
          )}
          <div className="mt-4 lg:mt-6 lg:pendek:mt-3">{children}</div>
        </main>
      </div>

      <div
        aria-hidden="true"
        className="sticky top-0 hidden h-dvh overflow-hidden lg:block"
        style={{ backgroundColor: tema.gelap }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={tema.id}
            {...GANTI}
            className="absolute inset-0 grid place-items-center"
            style={{ backgroundColor: tema.gelap }}
          >
            <div className="relative w-[min(58%,calc(76dvh*9/16))]">
              <div className="absolute inset-0 origin-bottom translate-x-[24%] rotate-10">
                <Sampul tema={belakang} lubang={tema.gelap} {...pasangan} />
              </div>
              <div className="relative origin-bottom -translate-x-[10%] -rotate-4">
                <Sampul tema={tema} lubang={tema.gelap} {...pasangan} />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
