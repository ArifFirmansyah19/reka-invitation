"use client";

import { Pause, Play } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { useKatalog } from "@/components/Katalog";
import { useKata } from "@/lib/bahasa";
import { rupiah } from "@/lib/paket";
import { mulaiTutor } from "./Kepala";
import RodaTema from "./RodaTema";
import {
  FOKUS_TERANG,
  TAUTAN_TERANG,
  TOMBOL_GARIS,
  TOMBOL_TERANG,
  WADAH,
} from "./gaya";
import { useSalam } from "./sapaan";
import Ringkas from "./Ringkas";

// Jeda sebelum temanya berganti sendiri
const JEDA = 4000;
const JEDA_GERAK = 6500;

// Pergantian otomatis hanya mengubah bagian ini. Tema di bagian demo baru ikut
// berganti kalau rodanya diputar pengunjung, supaya isian pengunjung tidak terganggu.
export default function Hero({ tema: awal, pasangan, onPilih, onWarna }) {
  const { tema: TEMA } = useKatalog();
  const kata = useKata();
  const salam = useSalam(kata.en);
  // Harga termurah dari tema yang sudah bisa dipesan
  const mulai = Math.min(
    ...TEMA.filter((t) => t.siap).map((t) => t.tarif.harga),
  );
  const [warna, setWarna] = useState(awal.gelap);
  const [putar, setPutar] = useState(true);
  const [ditahan, setDitahan] = useState(false);
  const ref = useRef(null);
  const terlihat = useInView(ref, { amount: 0.4 });
  const diam = useReducedMotion();

  return (
    <section
      data-hero
      className="overflow-hidden text-white transition-colors duration-1000 ease-in-out"
      style={{ backgroundColor: warna }}
    >
      <div
        className={`${WADAH} grid items-center gap-11 pt-8 pb-14 md:pt-10 lg:grid-cols-[1.15fr_1fr] lg:pb-20`}
      >
        <div className="flex flex-col gap-6">
          <h1 className="max-w-[12ch] text-[clamp(44px,6.6vw,96px)] leading-none font-bold tracking-[-0.045em] text-balance [word-spacing:0.05em]">
            {kata(
              "Undangan digital sesuai seleramu.",
              "Digital invitations, your style.",
            )}
          </h1>
          <p className="max-w-[40ch] text-xl leading-normal">
            {salam}{" "}
            <Ringkas
              hp={kata(
                `Isi sendiri mulai ${rupiah(mulai)}, atau dibuatkan admin.`,
                `Do it yourself from ${rupiah(mulai)}, or leave it to us.`,
              )}
            >
              {kata(
                `Mau yang floral, adat, minimalis, atau komik? Isi sendiri mulai ${rupiah(mulai)}, atau dibuatkan admin. Bayarnya nanti, saat siap disebar.`,
                `Floral, traditional, minimalist, or comic? Do it yourself from ${rupiah(mulai)}, or leave it to us. Pay later, when you are ready to share it.`,
              )}
            </Ringkas>
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#coba" className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}>
              {kata("Coba gratis", "Try it free")}
            </a>
            <a href="#tema" className={`${TOMBOL_GARIS} ${FOKUS_TERANG}`}>
              {kata("Lihat semua tema", "See all themes")}
            </a>
          </div>
          <button
            type="button"
            onClick={mulaiTutor}
            className={`-mt-2 self-start pl-2! ${TAUTAN_TERANG} ${FOKUS_TERANG}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/tutor/oyen.webp"
              alt=""
              width="33"
              height="46"
              className="-mt-5 h-11.5 w-auto"
            />
            {kata(
              "Baru di sini? Ditemani Oyen",
              "New here? Let Oyen guide you",
            )}
          </button>
        </div>

        <div
          ref={ref}
          data-tutor="roda"
          onPointerEnter={(e) => e.pointerType === "mouse" && setDitahan(true)}
          onPointerLeave={() => setDitahan(false)}
          className="flex min-w-0 flex-col items-center"
        >
          <RodaTema
            daftar={TEMA}
            awal={awal.id}
            pasangan={pasangan}
            jalan={putar && terlihat && !ditahan && !diam}
            jeda={JEDA}
            jedaGerak={JEDA_GERAK}
            onGanti={(t) => {
              setWarna(t.gelap);
              onWarna(t.gelap);
            }}
            onPilih={(t) => t.siap && onPilih(t.id)}
            // Begitu dipegang, rodanya tidak berputar sendiri lagi
            onSentuh={() => setPutar(false)}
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
              {putar
                ? kata("Berhenti dulu", "Pause")
                : kata("Putar otomatis", "Autoplay")}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
