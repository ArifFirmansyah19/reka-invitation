"use client";

import { Pause, Play } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import HargaTema from "@/components/HargaTema";
import { useKatalog } from "@/components/Katalog";
import Sampul from "./Sampul";
import { FOKUS_TERANG, TOMBOL_GARIS, TOMBOL_TERANG, WADAH } from "./gaya";
import { useSalam } from "./sapaan";
import Ringkas from "./Ringkas";

// Jeda sebelum temanya berganti sendiri
const JEDA = 4000;

// Tiga sampul seperti kipas. Sampul baru muncul pelan sambil bergeser ke
// tempatnya, sampul lama tetap di bawahnya sampai tertutup, jadi tidak berkedip.
const HALUS = { duration: 1.3, ease: [0.3, 0, 0.15, 1] };
const letak = (sisi, geser = 0) => ({
  x: `${sisi * 19 + geser * 9}%`,
  rotate: sisi * 9 + geser * 4,
});
const gerak = (sisi) => ({
  masuk: (arah) => ({ ...letak(sisi, arah), opacity: 0 }),
  diam: {
    ...letak(sisi),
    opacity: 1,
    transition: { ...HALUS, opacity: { duration: 0.9, ease: "easeInOut" } },
  },
  keluar: (arah) => ({
    ...letak(sisi, -arah),
    opacity: 0,
    transition: {
      ...HALUS,
      opacity: { duration: 0.6, delay: 0.6, ease: "easeInOut" },
    },
  }),
});

// Pergantian otomatis hanya mengubah bagian ini. Tema di bagian demo baru ikut
// berganti kalau sampulnya digeser, supaya isian pengunjung tidak terganggu.
export default function Hero({ tema: awal, pasangan, onPilih, onWarna }) {
  const { tema: TEMA } = useKatalog();
  const salam = useSalam();
  const [id, setId] = useState(awal.id);
  const [arah, setArah] = useState(1);
  const [putar, setPutar] = useState(true);
  const [ditahan, setDitahan] = useState(false);
  const ref = useRef(null);
  const terlihat = useInView(ref, { amount: 0.4 });
  const diam = useReducedMotion();
  const posisi = Math.max(
    0,
    TEMA.findIndex((t) => t.id === id),
  );
  const tema = TEMA[posisi];
  const ambil = (geser) => TEMA[(posisi + geser + TEMA.length) % TEMA.length];
  const pindah = (geser) => {
    setArah(geser);
    setId(ambil(geser).id);
    onWarna(ambil(geser).gelap);
    if (ambil(geser).siap) onPilih(ambil(geser).id);
  };
  const { id: berikut, gelap: warnaBerikut } = ambil(1);
  const jalan = putar && terlihat && !ditahan && !diam;

  useEffect(() => {
    if (!jalan) return;
    const jam = setInterval(() => {
      if (document.hidden) return;
      setArah(1);
      setId(berikut);
      onWarna(warnaBerikut);
    }, JEDA);
    return () => clearInterval(jam);
  }, [jalan, berikut, warnaBerikut, onWarna]);

  return (
    <section
      data-hero
      className="overflow-hidden text-white transition-colors duration-1000 ease-in-out"
      style={{ backgroundColor: tema.gelap }}
    >
      <div
        className={`${WADAH} grid items-center gap-11 pt-8 pb-14 md:pt-10 lg:grid-cols-[1.15fr_1fr] lg:pb-20`}
      >
        <div className="flex flex-col gap-6">
          <h1 className="max-w-[12ch] text-[clamp(44px,6.6vw,96px)] leading-none font-bold tracking-[-0.045em] text-balance [word-spacing:0.05em]">
            Undangan digital sesuai seleramu.
          </h1>
          <p className="max-w-[40ch] text-xl leading-normal">
            <Ringkas hp={`${salam} Edit sendiri, atau titip ke admin.`}>
              {salam} Mau yang floral, adat, minimalis, atau komik? Edit
              sendiri, bayar, langsung jadi. Atau titip ke admin, terima beres.
            </Ringkas>
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#coba" className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}>
              Coba gratis
            </a>
            <a href="#tema" className={`${TOMBOL_GARIS} ${FOKUS_TERANG}`}>
              Lihat semua tema
            </a>
          </div>
        </div>

        <div
          ref={ref}
          onPointerEnter={(e) => e.pointerType === "mouse" && setDitahan(true)}
          onPointerLeave={() => setDitahan(false)}
          className="flex flex-col items-center gap-7"
        >
          {/* Digeser dengan kursor atau jari. Dari keyboard pakai panah kiri kanan */}
          <motion.div
            role="group"
            aria-label={`Contoh tema: ${tema.nama}. Geser untuk melihat tema lain.`}
            tabIndex={0}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            dragMomentum={false}
            onDragStart={() => setDitahan(true)}
            onDragEnd={(_, { offset, velocity }) => {
              setDitahan(false);
              const jauh = offset.x + velocity.x * 0.15;
              if (Math.abs(jauh) > 50) pindah(jauh < 0 ? 1 : -1);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") pindah(1);
              if (e.key === "ArrowLeft") pindah(-1);
            }}
            className={`relative aspect-9/16 w-[min(74vw,330px)] cursor-grab touch-pan-y select-none active:cursor-grabbing [&_img]:pointer-events-none ${FOKUS_TERANG}`}
          >
            {[-1, 1, 0].map((sisi) => (
              <AnimatePresence key={sisi} initial={false} custom={arah}>
                <motion.div
                  key={ambil(sisi).id}
                  aria-hidden={sisi !== 0}
                  className="absolute inset-0 origin-bottom"
                  custom={arah}
                  variants={gerak(sisi)}
                  initial="masuk"
                  animate="diam"
                  exit="keluar"
                >
                  <Sampul
                    tema={ambil(sisi)}
                    lubang={ambil(sisi).gelap}
                    {...pasangan}
                  />
                </motion.div>
              </AnimatePresence>
            ))}
          </motion.div>
          <div className="relative z-10">
            <div className="flex min-w-40 flex-col items-center">
              <p
                aria-live={jalan ? "off" : "polite"}
                className="text-center text-lg font-bold"
              >
                {tema.nama}
              </p>
              <HargaTema
                tarif={tema.tarif}
                segera={!tema.siap}
                redup="text-white/80"
                className="mt-1"
              />
              {!diam && (
                <button
                  type="button"
                  onClick={() => setPutar(!putar)}
                  className={`-mb-2 inline-flex min-h-11 cursor-pointer items-center gap-2 px-4 text-sm ${FOKUS_TERANG}`}
                >
                  {putar ? (
                    <Pause aria-hidden="true" size={14} />
                  ) : (
                    <Play aria-hidden="true" size={14} />
                  )}
                  {putar ? "Berhenti dulu" : "Putar lagi"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
