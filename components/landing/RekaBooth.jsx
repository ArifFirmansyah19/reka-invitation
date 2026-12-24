"use client";

import { Printer } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { rupiah } from "@/lib/paket";
import KodeQr from "@/components/booth/KodeQr";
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

export default function RekaBooth({ pasangan, situs }) {
  const { bingkai: daftar, hargaBooth } = useKatalog();
  const [idBingkai, setIdBingkai] = useState(daftar[0].id);
  const [jepretan, setJepretan] = useState(0);
  const bingkai = daftar.find((b) => b.id === idBingkai) ?? daftar[0];

  const coba = `/demo/booth?template=${encodeURIComponent(bingkai.id)}`;

  const gantiBingkai = (id) => {
    setIdBingkai(id);
    setJepretan((n) => n + 1);
  };

  return (
    <section
      id="booth"
      className="scroll-mt-0 overflow-hidden transition-colors duration-400"
      style={{ backgroundColor: bingkai.latar }}
    >
      <div
        className={`${WADAH} grid items-center gap-13 py-18 lg:grid-cols-[1.1fr_1fr] lg:py-28`}
      >
        <div className="flex min-w-0 flex-col gap-6">
          <h2 className="text-[clamp(54px,9vw,132px)] leading-[0.92] font-extrabold tracking-[-0.06em]">
            RekaBooth
          </h2>
          <p className="max-w-[38ch] text-[clamp(20px,1.8vw,25px)] leading-[1.4] font-medium">
            <Ringkas hp="Photobooth di HP tamumu, fotonya masuk ke Drive kamu.">
              Tamumu siap bergaya? Photobooth-nya ada di HP mereka, bingkainya
              terpasang, fotonya masuk ke Google Drive kamu.
            </Ringkas>
          </p>
          <p className="text-xl font-bold">
            {rupiah(hargaBooth)} per template
            <span className="max-sm:hidden">, sekali bayar</span>.
          </p>
          <PilihKelompok
            semua={daftar}
            dipilih={bingkai.kelompok}
            onPilih={(k) =>
              gantiBingkai(daftar.find((b) => b.kelompok === k).id)
            }
            className="min-w-0 max-md:-mx-5 max-md:px-5 md:flex-wrap"
          />
          <div
            role="group"
            aria-label="Pilih bingkai"
            className="flex flex-wrap gap-2.5"
          >
            {daftar
              .filter((b) => b.kelompok === bingkai.kelompok)
              .map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={b.id === idBingkai}
                  onClick={() => gantiBingkai(b.id)}
                  className={`${pilihan(b.id === idBingkai)} ${FOKUS}`}
                >
                  {b.nama}
                </button>
              ))}
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setJepretan((n) => n + 1)}
            className={`self-start ${TOMBOL_UTAMA} ${FOKUS}`}
          >
            Jepret lagi
          </motion.button>
          {/* Di laptop kodenya discan pakai HP. Di HP cukup ditekan. */}
          <div className="flex items-center gap-5 max-lg:hidden">
            <KodeQr
              tautan={situs + coba}
              label="Kode QR untuk mencoba RekaBooth di HP"
              className="size-40 shrink-0 rounded-lg"
            />
            <div>
              <p className="max-w-[24ch] text-xl leading-snug font-bold">
                Scan pakai kamera HP, langsung bisa jepret.
              </p>
              <Link
                href={`/demo/booth/qr?template=${encodeURIComponent(bingkai.id)}`}
                className={`mt-1 ${TAUTAN} ${FOKUS}`}
              >
                <Printer aria-hidden="true" size={18} />
                Lihat poster untuk meja tamu
              </Link>
            </div>
          </div>
          <Link
            href={coba}
            className={`self-start lg:hidden ${TOMBOL_GARIS} ${FOKUS}`}
          >
            Coba pakai kameramu
          </Link>
        </div>

        <div className="flex flex-col items-center">
          <div className="grid h-16 w-full max-w-100 place-items-center rounded-[10px] bg-tinta">
            <div className="h-2.5 w-[86%] rounded-full bg-black" />
          </div>
          <div className="relative z-10 -mt-7 flex w-full max-w-100 justify-center overflow-hidden">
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
        </div>
      </div>
    </section>
  );
}
