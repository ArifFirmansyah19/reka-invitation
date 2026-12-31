"use client";

import { ChevronDown, Printer } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useKata } from "@/lib/bahasa";
import { sebagian } from "@/lib/bingkai";
import { rupiah } from "@/lib/paket";
import KodeQr from "@/components/booth/KodeQr";
import MiniStrip from "@/components/booth/MiniStrip";
import PilihKelompok from "@/components/booth/PilihKelompok";
import { useKatalog } from "@/components/Katalog";
import StripBooth from "./StripBooth";
import {
  TOMBOL_GARIS,
  TOMBOL_UTAMA,
  FOKUS,
  TAUTAN,
  WADAH,
  pilihan,
} from "./gaya";
import Ringkas from "./Ringkas";

// Di HP templatenya dipilih dari gambarnya, digeser ke samping. Namanya saja
// tidak cukup, karena stripnya belum kelihatan waktu memilih.
function GambarTemplate({ daftar, dipilih, pasangan, onPilih, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const wadah = ref.current;
    const el = wadah.querySelector('[aria-pressed="true"]');
    if (el)
      wadah.scrollTo({
        left: el.offsetLeft - (wadah.clientWidth - el.offsetWidth) / 2,
        behavior: "smooth",
      });
  }, [dipilih]);
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className="relative -mx-5 flex items-start gap-3 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:-mx-10 md:px-10 lg:hidden"
    >
      {daftar.map((b) => {
        const aktif = b.id === dipilih;
        return (
          <button
            key={b.id}
            type="button"
            aria-pressed={aktif}
            onClick={() => onPilih(b.id)}
            className={`w-19 shrink-0 cursor-pointer rounded-xl ${FOKUS}`}
          >
            <span
              className={`block h-27 overflow-hidden rounded-xl border-3 transition-colors ${aktif ? "border-tinta" : "border-transparent"}`}
            >
              <span className="block overflow-hidden rounded-lg">
                <MiniStrip bingkai={b} pasangan={pasangan} pas />
              </span>
            </span>
            <span
              className={`mt-1.5 block text-sm leading-tight ${aktif ? "font-extrabold" : "font-medium"}`}
            >
              {b.nama}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Pilihan yang langsung terlihat. Sisanya dibuka lewat tombol.
const AWAL = 4;

export default function RekaBooth({ pasangan, situs }) {
  const kata = useKata();
  const { bingkai: daftar, hargaBooth } = useKatalog();
  const [semua, setSemua] = useState(false);
  const [idBingkai, setIdBingkai] = useState(daftar[0].id);
  const [jepretan, setJepretan] = useState(0);
  const bingkai = daftar.find((b) => b.id === idBingkai) ?? daftar[0];

  const sekelompok = daftar.filter((b) => b.kelompok === bingkai.kelompok);
  const tampil = sebagian(
    sekelompok.map((b) => b.id),
    bingkai.id,
    semua ? 0 : AWAL,
  );

  const coba = `/demo/booth?template=${encodeURIComponent(bingkai.id)}`;

  const gantiBingkai = (id) => {
    setIdBingkai(id);
    setJepretan((n) => n + 1);
  };

  const jepret = (
    <motion.button
      type="button"
      data-tutor="jepret"
      whileTap={{ scale: 0.94 }}
      onClick={() => setJepretan((n) => n + 1)}
      className={`max-sm:px-3! ${TOMBOL_UTAMA} ${FOKUS}`}
    >
      {kata("Jepret lagi", "Snap again")}
    </motion.button>
  );

  return (
    <section
      id="booth"
      className="scroll-mt-0 overflow-hidden transition-colors duration-400"
      style={{ backgroundColor: bingkai.latar }}
    >
      <div
        className={`${WADAH} grid items-center gap-13 py-18 max-lg:gap-6 max-md:py-12 lg:grid-cols-[1.1fr_1fr] lg:py-28`}
      >
        <div className="flex min-w-0 flex-col gap-6 max-lg:gap-4">
          <h2 className="text-[clamp(54px,9vw,132px)] leading-[0.92] font-extrabold tracking-[-0.06em]">
            RekaBooth
          </h2>
          <p className="max-w-[38ch] text-[clamp(20px,1.8vw,25px)] leading-[1.4] font-medium">
            <Ringkas
              hp={kata(
                "Photobooth di HP tamumu, fotonya masuk ke Drive kamu.",
                "A photobooth on your guests' phones, saved to your Drive.",
              )}
            >
              {kata(
                "Tamumu siap bergaya? Photobooth-nya ada di HP mereka, bingkainya terpasang, fotonya masuk ke Google Drive kamu.",
                "Guests ready to pose? The photobooth is on their phones, the frame is already on, and every photo lands in your Google Drive.",
              )}
            </Ringkas>
          </p>
          <p className="text-xl font-bold">
            {rupiah(hargaBooth)} {kata("per template", "per template")}
            <span className="max-sm:hidden">
              {kata(", sekali bayar", ", one-time payment")}
            </span>
            .
            <span className="block text-base font-medium max-lg:hidden">
              {kata(
                "Pilih templatenya, ganti namanya.",
                "Pick a template, add your names.",
              )}
            </span>
          </p>
          <PilihKelompok
            semua={daftar}
            dipilih={bingkai.kelompok}
            onPilih={(k) =>
              gantiBingkai(daftar.find((b) => b.kelompok === k).id)
            }
            className="-mx-5 min-w-0 px-5 md:-mx-10 md:px-10 lg:hidden"
          />
          <GambarTemplate
            key={bingkai.kelompok}
            daftar={sekelompok}
            dipilih={bingkai.id}
            pasangan={pasangan}
            onPilih={gantiBingkai}
            label={kata("Pilih bingkai", "Pick a frame")}
          />
          <PilihKelompok
            semua={daftar}
            dipilih={bingkai.kelompok}
            onPilih={(k) =>
              gantiBingkai(daftar.find((b) => b.kelompok === k).id)
            }
            batas={semua ? 0 : AWAL}
            className="min-w-0 flex-wrap max-lg:hidden"
          />
          <div
            role="group"
            aria-label={kata("Pilih bingkai", "Pick a frame")}
            className="flex flex-wrap gap-2.5 max-lg:hidden"
          >
            {sekelompok
              .filter((b) => tampil.includes(b.id))
              .map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={b.id === idBingkai}
                  onClick={() => gantiBingkai(b.id)}
                  className={`shrink-0 whitespace-nowrap ${pilihan(b.id === idBingkai)} ${FOKUS}`}
                >
                  {b.nama}
                </button>
              ))}
            <button
              type="button"
              aria-expanded={semua}
              onClick={() => setSemua(!semua)}
              className={`${TAUTAN} ${FOKUS}`}
            >
              {semua
                ? kata("Sembunyikan", "Show less")
                : kata("Lihat semua template", "See all templates")}
              <ChevronDown
                aria-hidden="true"
                size={20}
                className={`transition-transform ${semua ? "rotate-180" : ""}`}
              />
            </button>
          </div>
          <div className="flex max-lg:hidden">{jepret}</div>
          {/* Di laptop kodenya discan pakai HP. Di HP cukup ditekan. */}
          <div className="flex items-center gap-5 max-lg:hidden">
            <KodeQr
              tautan={situs + coba}
              label={kata(
                "Kode QR untuk mencoba RekaBooth di HP",
                "QR code to try RekaBooth on your phone",
              )}
              className="size-40 shrink-0 rounded-lg"
            />
            <div>
              <p className="max-w-[24ch] text-xl leading-snug font-bold">
                {kata(
                  "Scan pakai kamera HP, langsung bisa jepret.",
                  "Scan with your phone and start snapping.",
                )}
              </p>
              <Link
                href={`/demo/booth/qr?template=${encodeURIComponent(bingkai.id)}`}
                className={`mt-1 ${TAUTAN} ${FOKUS}`}
              >
                <Printer aria-hidden="true" size={18} />
                {kata(
                  "Lihat poster untuk meja tamu",
                  "See the guest table poster",
                )}
              </Link>
            </div>
          </div>
        </div>

        <div data-tutor="strip" className="flex flex-col items-center">
          <div className="grid h-16 w-full max-w-100 max-md:h-12 max-md:max-w-70 place-items-center rounded-[10px] bg-tinta">
            <div className="h-2.5 w-[86%] rounded-full bg-black" />
          </div>
          <div className="relative z-10 -mt-7 flex w-full max-w-100 max-md:-mt-5 max-md:max-w-70 justify-center overflow-hidden">
            <motion.div
              key={jepretan}
              className="w-[82%] max-w-77.5"
              initial={jepretan === 0 ? false : { y: "-80%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1.1, ease: [0.3, 0.7, 0.2, 1] }}
            >
              <StripBooth
                bingkai={bingkai}
                pasangan={pasangan}
                jepretan={jepretan}
              />
            </motion.div>
          </div>
          <div className="mt-6 grid w-full max-w-100 grid-cols-[2fr_3fr] gap-3 lg:hidden">
            {jepret}
            <Link
              href={coba}
              className={`max-sm:px-3! ${TOMBOL_GARIS} ${FOKUS}`}
            >
              {kata("Coba di kameramu", "Try your camera")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
