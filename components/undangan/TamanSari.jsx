"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { uraiTanggal } from "@/lib/tanggal";
import NamaLengkap from "./NamaLengkap";
import { HitungMundur, Instagram } from "./Bagian";
import GambarTema from "./GambarTema";
import { potongan } from "./Penuh";
import { bagianBiasa } from "./Rangkai";
import Susun from "./Susun";
import Taman from "./Taman";
import AyatArab, { adaKutipan, pakaiArti } from "./AyatArab";

const TINTA = "var(--w-4f1714,#4F1714)";
const Gambar = ({ nama, className }) => (
  <GambarTema
    src={`/tema/tamansari/${nama}.webp`}
    alt=""
    className={className}
  />
);

// Tamu seperti melangkah ke dalam taman: pohon dan bunga lewat di kiri kanan
const LEWAT = {
  joglo: { scale: 1.9, y: "10%" },
  "pohon-kiri": { x: "-75%", scale: 1.5 },
  "pohon-kanan": { x: "75%", scale: 1.5 },
  "kijang-kiri": { x: "-190%", scale: 1.8 },
  "kijang-kanan": { x: "190%", scale: 1.8 },
  semak: { y: "85%", scale: 1.7 },
};

export function BukaTaman({ tema }) {
  const [selesai, setSelesai] = useState(false);
  if (selesai) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-dvh justify-center overflow-clip"
      style={{ background: tema.gelap }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.8, delay: 1.1 }}
      onAnimationComplete={() => setSelesai(true)}
    >
      <div className="@container relative aspect-9/16 w-[min(100%,calc((100dvh-128px)*9/16))] self-start overflow-clip">
        <Taman
          gerak={(id) => ({
            animate: LEWAT[id],
            transition: { duration: 1.9, ease: [0.5, 0, 0.4, 1] },
          })}
        />
      </div>
    </motion.div>
  );
}

// Pemandangan yang lapisnya bergeser saat digulir
function Pemandangan({ foto, children, akhir = false }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: akhir ? ["start end", "end end"] : ["start start", "end start"],
  });
  // Diredam pegas, jadi geraknya tetap halus walau digulir cepat
  const maju = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.5,
  });
  const dari = akhir ? [1, 0] : [0, 1];
  const jauh = useTransform(maju, dari, ["0%", "22%"]);
  // Di akhir undangan pohonnya berhenti lebih ke tepi, memberi tempat untuk nama
  const tepi = akhir ? 16 : 0;
  const kiri = useTransform(maju, dari, [`-${tepi}%`, "-34%"]);
  const kanan = useTransform(maju, dari, [`${tepi}%`, "34%"]);
  const tengah = useTransform(maju, dari, ["0%", "14%"]);
  const depan = useTransform(maju, dari, ["0%", "24%"]);
  const gerak = {
    joglo: { y: jauh },
    foto: { y: tengah },
    "pohon-kiri": { x: kiri },
    "pohon-kanan": { x: kanan },
    "kijang-kiri": { x: kiri, y: tengah },
    "kijang-kanan": { x: kanan, y: tengah },
    semak: { y: depan },
  };
  return (
    <div
      ref={ref}
      className="@container relative aspect-9/16 w-full overflow-clip"
      style={{ color: TINTA }}
    >
      <Taman foto={foto} gerak={(id) => ({ style: gerak[id] })} />
      {children}
    </div>
  );
}

function Orang({ tema, foto, orang }) {
  return (
    <div className="text-center">
      <div className="relative mx-auto w-[70%] max-w-76 pb-6">
        <div
          role="img"
          aria-label={`Foto ${orang.panggilan}`}
          className="aspect-3/4 rounded-t-full border-6 border-[color:var(--w-fbf1df,#FBF1DF)]"
          style={{ background: foto }}
        />
        <Gambar
          nama="semak"
          className="absolute bottom-0 left-1/2 w-[128%] max-w-none -translate-x-1/2"
        />
      </div>
      <h2
        className="mt-5 text-[46px] leading-none text-balance"
        style={{ fontFamily: tema.font, color: tema.aksen }}
      >
        <NamaLengkap nama={orang.lengkap} />
      </h2>
      <p className="mx-auto mt-3 max-w-[30ch] text-balance">{orang.keluarga}</p>
      <Instagram nama={orang.instagram} />
    </div>
  );
}

// Dipakai tema dengan susunan "tamansari"
export default function TamanSari({
  tema,
  data,
  tamu,
  slug,
  booth,
  pemutar,
  titipSuara,
}) {
  const { wanita, pria, kutipan, susun = {} } = data;
  const satu = (i, ...bagian) =>
    tema.mempelai[i] ?? tema.galeri[i] ?? potongan(tema.foto, ...bagian);
  return (
    <div className="relative">
      <section className="relative">
        <Pemandangan foto={tema.foto}>
          <div className="absolute inset-x-[8cqi] top-[70%] text-center">
            <h1
              className="leading-[0.95]"
              style={{
                fontFamily: tema.font,
                fontSize: "min(15cqi, 72px)",
              }}
            >
              {wanita.panggilan}
              <br />
              &amp; {pria.panggilan}
            </h1>
          </div>
        </Pemandangan>
        <div className="px-6 pt-10 pb-4 text-center">
          <p className="text-lg">{susun.salam ?? "Sugeng rawuh"},</p>
          <p className="mx-auto max-w-[18ch] text-xl font-bold text-balance">
            {tamu}
          </p>
          <p className="mx-auto mt-4 max-w-[30ch] whitespace-pre-line text-balance">
            {susun.pembuka ??
              "Mampirlah ke taman kami, di hari pernikahan kami."}
          </p>
          <p
            className="mt-4 text-lg font-semibold"
            style={{ color: tema.aksen }}
          >
            {uraiTanggal(data.tanggal).panjang}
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
            <blockquote className="px-8 pt-16 pb-2 text-center">
              <Gambar nama="kijang" className="mx-auto w-24" />
              <AyatArab k={kutipan} warna={tema.aksen} />
              {pakaiArti(kutipan) && (
                <p
                  className="mt-6 text-[34px] leading-[1.12] text-balance"
                  style={{ fontFamily: tema.font, color: tema.aksen }}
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
              className="flex flex-col gap-16 overflow-clip px-6 py-16"
            >
              <Orang tema={tema} foto={satu(0, 50, 0, 106)} orang={wanita} />
              <Orang tema={tema} foto={satu(1, 50, 30, 118)} orang={pria} />
            </section>
          ),
          ...bagianBiasa({ tema, data, slug, booth, titipSuara }),
        }}
      />
      <section className="pt-16">
        <Pemandangan akhir>
          <div className="absolute inset-x-[10cqi] top-[14%] text-center">
            <p className="text-lg leading-snug font-semibold whitespace-pre-line text-balance">
              {susun.penutup ?? "Matur nuwun"}
            </p>
            <p
              className="mt-2 leading-[0.95]"
              style={{ fontFamily: tema.font, fontSize: "min(13cqi, 62px)" }}
            >
              {wanita.panggilan}
              <br />
              &amp; {pria.panggilan}
            </p>
          </div>
          <a
            href="/"
            target="_top"
            className={`absolute inset-x-0 top-[73%] mx-auto flex min-h-11 w-fit items-center font-semibold underline underline-offset-4 ${FOKUS}`}
          >
            Dibuat dengan Reka
          </a>
        </Pemandangan>
      </section>
    </div>
  );
}
