"use client";

import { ArrowLeft, House } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Sampul from "@/components/landing/Sampul";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import TombolBuka, { KepadaTamu } from "./TombolBuka";

// Demo tema yang baru jadi sampulnya. Sampulnya bisa dilihat, isinya menyusul.
export default function SedangDibuat({ tema, pasangan, tamu, dalamBingkai }) {
  const [terbuka, setTerbuka] = useState(false);
  const TOMBOL = `inline-flex min-h-13 cursor-pointer items-center justify-center rounded px-6 text-lg font-bold ${FOKUS_TERANG}`;
  const terang = { backgroundColor: tema.aksen, color: tema.gelap };
  return (
    <MotionConfig reducedMotion="user">
      {dalamBingkai && <style>{"html{scrollbar-width:none}"}</style>}
      <main
        className="relative mx-auto grid min-h-dvh max-w-120 place-items-center overflow-hidden text-white"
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
              exit={{ y: "-100%" }}
              transition={{ duration: 0.8, ease: [0.6, 0, 0.2, 1] }}
              className="absolute inset-0 flex flex-col items-center"
              style={{ backgroundColor: tema.gelap }}
            >
              <div className="w-[min(100%,calc((100dvh-128px)*9/16))]">
                <Sampul tema={tema} lubang={tema.gelap} {...pasangan} />
              </div>
              <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center">
                <KepadaTamu tamu={tamu} warna={tema.aksen} />
                <div className="flex flex-wrap justify-center gap-2.5">
                  {!dalamBingkai &&
                    [
                      ["/", "Home", House],
                      [`/tema/${tema.id}`, "Kembali ke tema", ArrowLeft],
                    ].map(([href, nama, Ikon]) => (
                      <Link
                        key={href}
                        href={href}
                        aria-label={nama}
                        title={nama}
                        className={`inline-flex size-12 items-center justify-center rounded-full border-[1.5px] border-white/60 transition-colors hover:bg-white/15 ${FOKUS_TERANG}`}
                      >
                        <Ikon aria-hidden="true" size={21} />
                      </Link>
                    ))}
                  <TombolBuka
                    onClick={() => setTerbuka(true)}
                    className={FOKUS_TERANG}
                    style={{ color: tema.aksen }}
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
