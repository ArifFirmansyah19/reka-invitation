"use client";

import { ArrowDown, Camera, Music2, Pause } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";

// Kecepatan gulir otomatis, dalam piksel per detik
const LAJU = 62;

// Halaman turun sendiri dengan pelan. Berhenti begitu tamu menyentuh atau
// menggulir halamannya, dan saat sudah sampai di bawah.
function useGulir() {
  const [jalan, setJalan] = useState(false);
  useEffect(() => {
    if (!jalan) return;
    // Tema yang berhenti di tiap layar dilepas dulu, supaya bisa turun pelan
    const akar = document.documentElement;
    akar.style.scrollSnapType = "none";
    let y = window.scrollY;
    let lalu = performance.now();
    let id = requestAnimationFrame(function langkah(kini) {
      // Tinggi halaman bisa berubah di tengah jalan
      if (Math.abs(window.scrollY - y) > 40) y = window.scrollY;
      y += (LAJU * Math.min(kini - lalu, 64)) / 1000;
      lalu = kini;
      window.scrollTo({ top: y, behavior: "instant" });
      if (y >= akar.scrollHeight - window.innerHeight - 1)
        return setJalan(false);
      id = requestAnimationFrame(langkah);
    });
    const berhenti = (e) => {
      if (e.target instanceof Element && e.target.closest("[data-panel]"))
        return;
      setJalan(false);
    };
    const PEMICU = ["pointerdown", "touchstart", "wheel", "keydown"];
    PEMICU.forEach((p) =>
      window.addEventListener(p, berhenti, { passive: true }),
    );
    return () => {
      cancelAnimationFrame(id);
      akar.style.scrollSnapType = "";
      PEMICU.forEach((p) => window.removeEventListener(p, berhenti));
    };
  }, [jalan]);
  return [jalan, setJalan];
}

// Batang kecil yang bergerak selama lagunya berbunyi
const Irama = () => (
  <span aria-hidden="true" className="flex h-4.5 items-end gap-[3px]">
    {[0, 0.35, 0.18].map((jeda) => (
      <span
        key={jeda}
        className="h-full w-[3px] origin-bottom rounded-full bg-current motion-safe:animate-irama"
        style={{ animationDelay: `${-jeda * 2}s` }}
      />
    ))}
  </span>
);

// Panel kecil di tepi kanan: photobooth, gulir otomatis, dan musik.
// onFoto kosong berarti photobooth-nya tidak dipakai di undangan ini.
export default function PanelSamping({ tema, musik, onFoto }) {
  const [gulir, setGulir] = useGulir();
  const [label, setLabel] = useState(true);
  useEffect(() => {
    const jeda = setTimeout(() => setLabel(false), 7000);
    return () => clearTimeout(jeda);
  }, []);
  const TOMBOL = `grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-current/15 active:bg-current/25 ${FOKUS_TERANG}`;
  return (
    <div
      data-panel
      // Di tema "Lagi Ramai" tepi kanan bawahnya sudah berisi tombol
      className={`sticky z-20 h-0 ${tema.susunan === "gulir" ? "top-[18svh]" : "top-[calc(50svh-74px)]"}`}
    >
      <motion.div
        initial={{ x: "110%" }}
        animate={{ x: 0 }}
        transition={{ duration: 0.8, delay: 1.6, ease: [0.2, 0.8, 0.2, 1] }}
        className="absolute top-0 right-0"
      >
        {onFoto && (
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={label ? { x: 0, opacity: 1 } : { x: 16, opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="pointer-events-none absolute top-2 right-full rotate-180 rounded-r-lg px-1 py-2.5 text-[13px] leading-none font-bold [writing-mode:vertical-rl]"
            style={{ backgroundColor: tema.aksen, color: tema.gelap }}
          >
            Photobooth
          </motion.span>
        )}
        <div
          role="group"
          aria-label="Pintasan"
          className="relative flex flex-col rounded-l-2xl py-1.5 pr-0.5 pl-1 shadow-[0_4px_18px_rgb(0_0_0/0.35)] ring-1 ring-white/25"
          style={{ backgroundColor: tema.gelap, color: tema.aksen }}
        >
          {onFoto && (
            <button
              type="button"
              aria-label="Buka photobooth"
              title="Photobooth"
              onClick={() => {
                setGulir(false);
                onFoto();
              }}
              className={TOMBOL}
            >
              <Camera aria-hidden="true" size={22} />
            </button>
          )}
          <button
            type="button"
            aria-label={gulir ? "Hentikan gulir otomatis" : "Gulir otomatis"}
            aria-pressed={gulir}
            title="Gulir otomatis"
            onClick={() => setGulir(!gulir)}
            className={TOMBOL}
          >
            {gulir ? (
              <Pause aria-hidden="true" size={20} fill="currentColor" />
            ) : (
              <ArrowDown aria-hidden="true" size={22} />
            )}
          </button>
          <button
            type="button"
            data-musik
            aria-label={musik.nyala ? "Matikan musik" : "Putar musik"}
            aria-pressed={musik.nyala}
            title="Musik"
            onClick={musik.nyala ? musik.matikan : musik.cobaLagi}
            className={TOMBOL}
          >
            {musik.nyala ? (
              <Irama />
            ) : (
              <span className="relative">
                <Music2 aria-hidden="true" size={21} />
                <span className="absolute top-1/2 left-1/2 h-[2px] w-7 -translate-1/2 -rotate-45 rounded-full bg-current" />
              </span>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
