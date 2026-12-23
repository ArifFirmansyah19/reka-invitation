"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useKatalog } from "@/components/Katalog";
import { Lambang } from "./Logo";
import Sampul from "./Sampul";
import { FOKUS_TERANG, TOMBOL_GARIS, TOMBOL_TERANG, WADAH } from "./gaya";

const MENU = [
  { href: "#tema", label: "Tema" },
  { href: "#coba", label: "Coba demo" },
  { href: "#cara", label: "Cara pesan" },
  { href: "#booth", label: "RekaBooth" },
  { href: "#harga", label: "Harga" },
];

function TombolPanah({ arah, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={arah === "kiri" ? "Tema sebelumnya" : "Tema berikutnya"}
      className={`grid size-12 cursor-pointer place-items-center rounded-full border-[1.5px] border-white transition-colors hover:bg-white/15 ${FOKUS_TERANG}`}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d={arah === "kiri" ? "M12.5 4l-6 6 6 6" : "M7.5 4l6 6-6 6"} />
      </svg>
    </button>
  );
}

export default function Hero({ tema, pasangan, onPilih }) {
  const { tema: TEMA } = useKatalog();
  const posisi = TEMA.findIndex((t) => t.id === tema.id);
  const ambil = (geser) => TEMA[(posisi + geser + TEMA.length) % TEMA.length];
  const pindah = (geser) => onPilih(ambil(geser).id);

  return (
    <section
      className="overflow-hidden text-white transition-colors duration-500"
      style={{ backgroundColor: tema.gelap }}
    >
      <header className={`${WADAH} flex items-center gap-8 py-4`}>
        <Link
          href="/"
          aria-label="Reka Invitation, beranda"
          className={`mr-auto inline-flex items-center gap-2.5 text-[26px] font-extrabold tracking-[-0.04em] ${FOKUS_TERANG}`}
        >
          <Lambang className="size-10 rounded-[11px] ring-[1.5px] ring-white/70" />
          Reka
        </Link>
        <nav aria-label="Menu utama" className="hidden gap-8 md:flex">
          {MENU.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`font-medium underline-offset-[5px] hover:underline ${FOKUS_TERANG}`}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <Link
          href="/login"
          className={`inline-flex min-h-11 items-center font-semibold underline underline-offset-[5px] ${FOKUS_TERANG}`}
        >
          Masuk
        </Link>
      </header>

      <div
        className={`${WADAH} grid items-center gap-11 pt-5 pb-12 md:pt-8 lg:grid-cols-[1.15fr_1fr] lg:pb-20`}
      >
        <div className="flex flex-col gap-6">
          <h1 className="max-w-[12ch] text-[clamp(44px,6.6vw,96px)] leading-none font-bold tracking-[-0.045em] text-balance [word-spacing:0.05em]">
            Undangan digital sesuai seleramu.
          </h1>
          <p className="max-w-[40ch] text-[19px] leading-normal">
            Floral, adat, minimalis, sampai komik. Edit sendiri, bayar, langsung
            jadi. Atau titip ke admin, terima beres.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#coba" className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}>
              Coba demo
            </a>
            <a href="#tema" className={`${TOMBOL_GARIS} ${FOKUS_TERANG}`}>
              Lihat semua tema
            </a>
          </div>
        </div>

        <div className="flex flex-col items-center gap-7">
          <div className="relative aspect-9/16 w-[min(74vw,330px)]">
            <AnimatePresence initial={false}>
              {[-1, 1, 0].map((geser) => {
                const kartu = ambil(geser);
                return (
                  <motion.div
                    key={kartu.id}
                    aria-hidden={geser !== 0}
                    className="absolute inset-0 origin-bottom"
                    style={{ zIndex: geser === 0 ? 2 : 1 }}
                    initial={{ opacity: 0, x: "0%", rotate: 0, scale: 0.9 }}
                    animate={{
                      opacity: 1,
                      x: `${geser * 19}%`,
                      rotate: geser * 9,
                      scale: 1,
                    }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 210, damping: 24 }}
                  >
                    <Sampul tema={kartu} lubang={tema.gelap} {...pasangan} />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
          <div className="relative z-10 flex items-center gap-3">
            <TombolPanah arah="kiri" onClick={() => pindah(-1)} />
            <p
              aria-live="polite"
              className="min-w-40 text-center text-lg font-bold"
            >
              {tema.nama}
            </p>
            <TombolPanah arah="kanan" onClick={() => pindah(1)} />
          </div>
        </div>
      </div>
    </section>
  );
}
