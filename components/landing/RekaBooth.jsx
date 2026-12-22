"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { BINGKAI, FOTO_TAMU } from "@/lib/tema";
import { uraiTanggal } from "@/lib/tanggal";
import Stiker from "./Stiker";
import { FOKUS, WADAH, pilihan } from "./gaya";

const LUBANG_FILM =
  "absolute inset-y-0 w-3.5 bg-[repeating-linear-gradient(180deg,transparent_0_9px,#fff_9px_21px,transparent_21px_28px)]";

function Strip({ bingkai, pasangan, jepretan }) {
  const hurufNama = pasangan.wanita.length + pasangan.pria.length + 3;
  const alas = { background: bingkai.alasNama };
  return (
    <div
      className={`relative pt-5 pb-6.5 ${bingkai.berlubang ? "px-8" : "px-5"}`}
      style={{ background: bingkai.kertas, color: bingkai.tinta }}
    >
      {bingkai.berlubang && (
        <>
          <div aria-hidden="true" className={`${LUBANG_FILM} left-2`} />
          <div aria-hidden="true" className={`${LUBANG_FILM} right-2`} />
        </>
      )}
      <div className="flex flex-col gap-3.5">
        {[0, 1, 2].map((i) => {
          const foto = FOTO_TAMU[(i + jepretan) % FOTO_TAMU.length];
          return (
            <div key={i} className="relative">
              <div
                role="img"
                aria-label={foto.alt}
                className="aspect-4/3"
                style={{
                  background: foto.gambar,
                  borderRadius: bingkai.sudut,
                  filter: bingkai.filter,
                }}
              />
              <Stiker
                jenis={bingkai.id}
                className={`absolute -bottom-4 size-16.5 ${
                  i % 2 ? "-left-3.5 -rotate-12" : "-right-3.5 rotate-12"
                }`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-6.5 text-center">
        <p
          className="mx-auto w-fit px-3.5 py-1 leading-[1.2]"
          style={{
            ...alas,
            fontFamily: bingkai.font,
            fontSize: Math.min(bingkai.ukuran, 480 / hurufNama),
          }}
        >
          {pasangan.wanita} &amp; {pasangan.pria}
        </p>
        <p
          className="mx-auto mt-1 w-fit px-2.5 text-[15px] font-bold"
          style={alas}
        >
          {uraiTanggal(pasangan.tanggal).pendek}
        </p>
      </div>
    </div>
  );
}

export default function RekaBooth({ pasangan }) {
  const [idBingkai, setIdBingkai] = useState(BINGKAI[0].id);
  const [jepretan, setJepretan] = useState(0);
  const bingkai = BINGKAI.find((b) => b.id === idBingkai);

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
        className={`${WADAH} grid items-center gap-13 py-16 lg:grid-cols-[1.1fr_1fr] lg:py-26`}
      >
        <div className="flex flex-col gap-6">
          <h2 className="text-[clamp(54px,9vw,132px)] leading-[0.92] font-extrabold tracking-[-0.06em]">
            RekaBooth
          </h2>
          <p className="max-w-[38ch] text-[clamp(20px,1.8vw,25px)] leading-[1.4] font-medium">
            Photobooth di HP tiap tamu. Mereka bergaya, bingkainya terpasang,
            fotonya masuk ke Google Drive kamu.
          </p>
          <div
            role="group"
            aria-label="Pilih bingkai"
            className="flex flex-wrap gap-2.5"
          >
            {BINGKAI.map((b) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={b.id === idBingkai}
                onClick={() => gantiBingkai(b.id)}
                className={`min-h-12 text-[17px] ${pilihan(b.id === idBingkai)} ${FOKUS}`}
              >
                {b.nama}
              </button>
            ))}
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setJepretan((n) => n + 1)}
            className={`min-h-16 cursor-pointer self-start rounded bg-ceri px-8 text-xl font-extrabold text-white transition-colors hover:bg-[#96092c] ${FOKUS}`}
          >
            Jepret lagi
          </motion.button>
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
              <Strip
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
