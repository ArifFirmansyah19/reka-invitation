"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { uraiTanggal } from "@/lib/tanggal";
import NamaLengkap from "./NamaLengkap";
import { HitungMundur, Instagram } from "./Bagian";
import GambarTema from "./GambarTema";
import Gerbang, { putarPintu } from "./Gerbang";
import { Sela } from "./Kayon";
import { potongan } from "./Penuh";
import { bagianBiasa } from "./Rangkai";
import Susun from "./Susun";
import AyatArab, { adaKutipan, pakaiArti } from "./AyatArab";

// Sama dengan letak sampul di Undangan.jsx, supaya sambungannya tidak terlihat
const KOTAK =
  "@container relative aspect-9/16 w-[min(100%,calc((100dvh-128px)*9/16))]";

// Pintu terbuka lebar, lalu tamu seperti berjalan masuk
export function BukaRegol({ tema }) {
  const [selesai, setSelesai] = useState(false);
  if (selesai) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-dvh justify-center overflow-clip"
      style={{ background: tema.gelap }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.8, delay: 1.7 }}
      onAnimationComplete={() => setSelesai(true)}
    >
      <motion.div
        className={`${KOTAK} origin-[50%_58%] self-start`}
        initial={{ scale: 1 }}
        animate={{ scale: 2.7 }}
        transition={{ duration: 1.7, delay: 0.8, ease: [0.6, 0, 0.5, 1] }}
      >
        <Gerbang
          gerak={(sisi) => ({
            initial: { rotateY: putarPintu(sisi, 20) },
            animate: { rotateY: putarPintu(sisi, 96) },
            transition: { duration: 1.7, ease: [0.45, 0, 0.2, 1] },
          })}
        />
      </motion.div>
    </motion.div>
  );
}

// Foto di dalam lengkung emas berbunga
function Lengkung({ foto, label, className = "" }) {
  return (
    <div className={`relative mx-auto aspect-[400/560] ${className}`}>
      <div
        role="img"
        aria-label={label}
        className="absolute inset-x-[14.5%] top-[6.6%] bottom-[6.4%] [border-radius:50%_50%_0_0/30%_30%_0_0]"
        style={{ background: foto }}
      />
      <GambarTema
        src="/tema/regol/lengkung.webp"
        alt=""
        className="absolute inset-0 size-full"
      />
    </div>
  );
}

function Orang({ tema, foto, orang }) {
  return (
    <div className="text-center">
      <Lengkung
        foto={foto}
        label={`Foto ${orang.panggilan}`}
        className="w-[78%] max-w-84"
      />
      <h2
        className="mt-5 text-[36px] leading-[1.08] text-balance"
        style={{ fontFamily: tema.font, color: tema.aksen }}
      >
        <NamaLengkap nama={orang.lengkap} />
      </h2>
      <p className="mx-auto mt-2 max-w-[30ch] text-balance">{orang.keluarga}</p>
      <Instagram nama={orang.instagram} />
    </div>
  );
}

// Di akhir undangan, pintunya menutup pelan mengikuti guliran
function Menutup({ tema, wanita, pria, penutup }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end end"],
  });
  // Diredam pegas, jadi geraknya tetap halus walau digulir cepat
  const maju = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.5,
  });
  const kiri = useTransform(maju, [0.15, 1], [84, 14]);
  const kanan = useTransform(maju, [0.15, 1], [-84, -14]);
  return (
    <section className="pt-18">
      <div className="px-6 text-center">
        <p className="text-lg">Matur nuwun</p>
        <p className="mx-auto mt-1 max-w-[28ch] whitespace-pre-line text-balance">
          {penutup ?? "Terima kasih sudah ikut mendoakan kami."}
        </p>
        <p
          className="mt-5 text-[46px] leading-[1.05]"
          style={{ fontFamily: tema.font, color: tema.aksen }}
        >
          {wanita.panggilan}
          <br />
          &amp; {pria.panggilan}
        </p>
      </div>
      <div
        ref={ref}
        className="@container relative mt-8 aspect-9/16 w-full overflow-clip [mask-image:linear-gradient(transparent,#000_12%)]"
      >
        <Gerbang
          foto={tema.foto}
          gerak={(sisi) => ({ style: { rotateY: sisi < 0 ? kiri : kanan } })}
        />
        <a
          href="/"
          target="_top"
          className={`absolute inset-x-0 bottom-20 mx-auto flex min-h-11 w-fit items-center underline underline-offset-4 ${FOKUS_TERANG}`}
        >
          Dibuat dengan Reka
        </a>
      </div>
    </section>
  );
}

// Dipakai tema dengan susunan "regol"
export default function Regol({
  tema,
  data,
  tamu,
  slug,
  booth,
  pemutar,
  titipSuara,
}) {
  const { wanita, pria, kutipan, susun = {} } = data;
  const huruf = { fontFamily: tema.font, color: tema.aksen };
  const satu = (i, ...bagian) =>
    tema.mempelai[i] ?? tema.galeri[i] ?? potongan(tema.foto, ...bagian);
  return (
    <div className="relative bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.028)_0_1px,transparent_1px_60px)]">
      <section className="relative overflow-clip px-6 pt-14 pb-16 text-center">
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-[-20%] top-0 h-190 bg-[radial-gradient(closest-side,rgb(240_200_120/0.34),transparent)]"
          animate={{ opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative">
          <p className="text-lg">{susun.salam ?? "Sugeng rawuh"},</p>
          <p className="mx-auto max-w-[18ch] text-xl font-bold text-balance">
            {tamu}
          </p>
          <Lengkung
            foto={tema.foto}
            label="Foto pasangan"
            className="mt-6 w-[88%] max-w-92"
          />
          <h1
            className="mt-6 leading-[1.05]"
            style={{ ...huruf, fontSize: tema.ukuranNama * 1.3 }}
          >
            {wanita.panggilan}
            <br />
            &amp; {pria.panggilan}
          </h1>
          <p className="mt-4 text-lg font-semibold">
            {uraiTanggal(data.tanggal).panjang}
          </p>
          <p className="mx-auto mt-2 max-w-[30ch] whitespace-pre-line text-balance">
            {susun.pembuka ??
              "Kami membuka pintu untukmu di hari pernikahan kami."}
          </p>
        </div>
      </section>
      {pemutar}
      <Susun
        tema={tema}
        data={data}
        isi={{
          mundur: <HitungMundur tema={tema} data={data} />,
          kutipan: adaKutipan(kutipan) && (
            <blockquote className="px-8 pt-18 pb-4 text-center">
              <Sela warna={tema.aksen} />
              <AyatArab k={kutipan} warna={tema.aksen} />
              {pakaiArti(kutipan) && (
                <p
                  className="mt-8 text-[25px] leading-[1.32] text-balance"
                  style={huruf}
                >
                  {kutipan.teks}
                </p>
              )}
              {kutipan.sumber && (
                <footer className="mt-4">{kutipan.sumber}</footer>
              )}
            </blockquote>
          ),
          mempelai: (
            <section
              aria-label="Kedua mempelai"
              className="flex flex-col gap-14 px-6 py-16"
            >
              <Orang tema={tema} foto={satu(0, 50, 0, 106)} orang={wanita} />
              <Sela warna={tema.aksen} />
              <Orang tema={tema} foto={satu(1, 50, 30, 118)} orang={pria} />
            </section>
          ),
          ...bagianBiasa({ tema, data, slug, booth, titipSuara }),
        }}
      />
      <Menutup
        tema={tema}
        wanita={wanita}
        pria={pria}
        penutup={susun.penutup}
      />
    </div>
  );
}
