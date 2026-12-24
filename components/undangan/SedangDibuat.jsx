"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Sampul from "@/components/landing/Sampul";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { LUKISAN } from "@/lib/lukisan";
import { PENUH } from "@/lib/penuh";
import { uraiTanggal } from "@/lib/tanggal";
import Lukisan from "./Lukisan";
import { ISI_PENUH } from "./SampulPenuh";
import TombolBuka, { KepadaTamu } from "./TombolBuka";

// Demo tema yang baru jadi sampulnya. Sampulnya bisa dilihat, isinya menyusul.
export default function SedangDibuat({
  tema,
  pasangan,
  tamu,
  tokoh,
  dalamBingkai,
}) {
  const [terbuka, setTerbuka] = useState(false);
  const TOMBOL = `inline-flex min-h-13 cursor-pointer items-center justify-center rounded px-6 text-lg font-bold ${FOKUS_TERANG}`;
  const desain = tema.desain ?? tema.id;
  // Sampul yang memenuhi layar, tombolnya di atas warna kertasnya
  const lukis = LUKISAN[desain] ?? PENUH[desain];
  const SampulPenuh = ISI_PENUH[desain] ?? Lukisan;
  const terang = { backgroundColor: tema.aksen, color: tema.gelap };
  return (
    <MotionConfig reducedMotion="user">
      {dalamBingkai && <style>{"html{scrollbar-width:none}"}</style>}
      <main
        className="relative mx-auto grid min-h-dvh max-w-120 place-items-center overflow-clip text-white"
        style={{ backgroundColor: tema.gelap }}
      >
        <div className="px-8 py-24 text-center">
          <h1
            className="leading-[1.1]"
            style={{
              fontFamily: tema.font,
              color: tema.aksen,
              fontSize: tema.ukuranNama,
            }}
          >
            {tema.nama}
          </h1>
          <p className="mx-auto mt-5 max-w-[30ch] text-xl leading-snug font-bold">
            Template ini sedang dalam pengembangan.
          </p>
          <p className="mx-auto mt-3 max-w-[34ch] text-white/85">
            Sampulnya sudah jadi, isinya masih kami kerjakan. Sambil menunggu,
            coba tema lain yang sudah siap dipakai.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            {!dalamBingkai && (
              <Link href="/tema" className={TOMBOL} style={terang}>
                Lihat tema lain
              </Link>
            )}
            <button
              type="button"
              onClick={() => setTerbuka(false)}
              className={`min-h-11 cursor-pointer rounded px-4 font-semibold ring-[1.5px] ring-white/60 ring-inset transition-colors hover:bg-white/15 ${FOKUS_TERANG}`}
            >
              Lihat sampulnya lagi
            </button>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {!terbuka && (
            <motion.div
              key="sampul"
              initial={{ y: "-100%" }}
              animate={{ y: 0 }}
              exit={lukis ? { opacity: 0, scale: 1.12 } : { y: "-100%" }}
              transition={{
                duration: lukis ? 1.3 : 0.8,
                ease: [0.6, 0, 0.2, 1],
              }}
              className="absolute inset-0 flex flex-col items-center"
              style={{ backgroundColor: tema.gelap }}
            >
              {lukis ? (
                <>
                  <div
                    className={`absolute inset-x-0 top-0 ${lukis.transparan ? "bottom-0" : "bottom-26"}`}
                  >
                    <SampulPenuh
                      hidup
                      id={desain}
                      tokoh={tokoh}
                      a={pasangan.wanita}
                      b={pasangan.pria}
                      tanggal={uraiTanggal(pasangan.tanggal).panjang}
                    />
                  </div>
                  {/* Lukisannya memudar ke kertas, tempat nama tamu dan tombol */}
                  {!lukis.transparan && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-46"
                      style={{
                        background: `linear-gradient(transparent, ${lukis.kertas} 42%)`,
                      }}
                    />
                  )}
                </>
              ) : (
                <div className="w-[min(100%,calc((100dvh-128px)*9/16))]">
                  <Sampul tema={tema} lubang={tema.gelap} {...pasangan} />
                </div>
              )}
              <div
                className={`flex flex-col items-center gap-2 px-4 text-center ${lukis ? "absolute inset-x-0 bottom-0 pb-5" : "flex-1 justify-center"}`}
                style={
                  lukis && {
                    color: lukis.tinta,
                    animation: "muncul-pelan 1.2s ease-out 2.4s both",
                  }
                }
              >
                <KepadaTamu
                  tamu={tamu}
                  warna={lukis ? lukis.tinta : tema.aksen}
                />
                <div className="flex flex-wrap justify-center gap-2.5">
                  <TombolBuka
                    onClick={() => setTerbuka(true)}
                    className={FOKUS_TERANG}
                    style={{ color: lukis ? lukis.tinta : tema.aksen }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
