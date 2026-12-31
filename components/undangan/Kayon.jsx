"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { uraiTanggal } from "@/lib/tanggal";
import NamaLengkap from "./NamaLengkap";
import { HitungMundur, Instagram } from "./Bagian";
import { UntaianMelati, potongan } from "./Penuh";
import { bagianBiasa } from "./Rangkai";
import Susun from "./Susun";
import AyatArab, { adaKutipan, pakaiArti } from "./AyatArab";

const ASET = "/tema/kayon";
const Gambar = ({ nama, ...sisa }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <motion.img src={`${ASET}/${nama}.webp`} alt="" {...sisa} />
);

// Dua gunungan yang bertumpuk lalu bergeser ke tepi, seperti pembuka wayang.
// Dipasang di atas sampul saat undangan dibuka.
export function BukaKayon() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-30 h-dvh overflow-clip"
    >
      {[-1, 1].map((sisi) => (
        <Gambar
          key={sisi}
          nama="gunungan"
          className="absolute top-[5dvh] left-1/2 h-[74dvh] max-w-none origin-top"
          initial={{ x: "-50%", rotate: 0, scale: 0.74, opacity: 0 }}
          animate={{
            x: ["-50%", "-50%", `${-50 + sisi * 135}%`],
            rotate: [0, sisi * -3, sisi * 14],
            scale: [0.74, 0.92, 1.05],
            opacity: [0, 1, 1],
          }}
          transition={{
            duration: 2.1,
            times: [0, 0.3, 1],
            ease: [0.65, 0, 0.3, 1],
          }}
        />
      ))}
    </div>
  );
}

// Foto di dalam bingkai ukir. Potongan atasnya mengikuti lengkung gebyok.
function Gebyok({ foto, label, className = "" }) {
  return (
    <div className={`relative mx-auto aspect-[900/1240] ${className}`}>
      <div
        role="img"
        aria-label={label}
        className="absolute inset-x-[14%] top-[15.3%] bottom-[8.4%] [clip-path:polygon(0_22%,8%_12%,25%_3%,50%_0,75%_3%,92%_12%,100%_22%,100%_100%,0_100%)]"
        style={{ background: foto }}
      />
      <Gambar nama="gebyok" className="absolute inset-0 size-full" />
    </div>
  );
}

function Orang({ tema, foto, orang }) {
  return (
    <div className="text-center">
      <Gebyok
        foto={foto}
        label={`Foto ${orang.panggilan}`}
        className="w-[74%] max-w-80"
      />
      <h2
        className="mt-4 text-[42px] leading-[1.02] text-balance"
        style={{ fontFamily: tema.font, color: tema.aksen }}
      >
        <NamaLengkap nama={orang.lengkap} />
      </h2>
      <p className="mx-auto mt-2 max-w-[30ch] text-balance">{orang.keluarga}</p>
      <Instagram nama={orang.instagram} />
    </div>
  );
}

// Garis emas dengan kembang di tengah, seperti sela tumpal kain
export const Sela = ({ warna }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 240 24"
    className="mx-auto w-60"
    fill={warna}
  >
    {[0, 90, 180, 270].map((a) => (
      <path
        key={a}
        d="M120 12c-4-3-3-9 0-11c3 2 4 8 0 11z"
        transform={`rotate(${a + 45} 120 12)`}
      />
    ))}
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(120 12) scale(${s} 1)`}>
        <path d="M18-.6h72v1.2H18zM98-3l3 3-3 3-3-3z" />
        <circle cx="13" r="1.8" />
        <circle cx="108" r="1.4" />
      </g>
    ))}
  </svg>
);

const UNTAIAN = [
  { sisi: "left-1", tinggi: 190, lama: 5.2 },
  { sisi: "left-9", tinggi: 116, lama: 4.4 },
  { sisi: "right-1", tinggi: 190, lama: 5.6 },
  { sisi: "right-9", tinggi: 116, lama: 4.7 },
];

// Tanda pertunjukan selesai: dua gunungan bertemu di tengah saat digulir
function Tancep({ tema, wanita, pria, penutup }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  // Diredam pegas, jadi geraknya tetap halus walau digulir cepat
  const maju = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.5,
  });
  const kiri = useTransform(maju, [0.35, 1], ["-130%", "-78%"]);
  const kanan = useTransform(maju, [0.35, 1], ["30%", "-22%"]);
  const miringKiri = useTransform(maju, [0.35, 1], [-16, -5]);
  const miringKanan = useTransform(maju, [0.35, 1], [16, 5]);
  return (
    <section
      ref={ref}
      className="relative overflow-clip px-6 pt-20 pb-[min(112vw,540px)] text-center"
    >
      <p className="text-lg">Matur nuwun</p>
      <p className="mx-auto mt-1 max-w-[28ch] whitespace-pre-line text-balance">
        {penutup ?? "Terima kasih sudah ikut mendoakan kami."}
      </p>
      <p
        className="mt-5 text-[52px] leading-[0.98]"
        style={{ fontFamily: tema.font, color: tema.aksen }}
      >
        {wanita.panggilan}
        <br />
        &amp; {pria.panggilan}
      </p>
      <a
        href="/"
        target="_top"
        className={`mt-6 inline-flex min-h-11 items-center underline underline-offset-4 ${FOKUS_TERANG}`}
      >
        Dibuat dengan Reka
      </a>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[min(108vw,520px)]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(closest-side,rgb(233_160_70/0.38),transparent)]" />
        <Gambar
          nama="gunungan"
          className="absolute bottom-[-7%] left-1/2 h-[96%] max-w-none origin-bottom"
          style={{ x: kiri, rotate: miringKiri }}
        />
        <Gambar
          nama="gunungan"
          className="absolute bottom-[-7%] left-1/2 h-[96%] max-w-none origin-bottom"
          style={{ x: kanan, rotate: miringKanan }}
        />
      </div>
    </section>
  );
}

// Dipakai tema dengan susunan "kayon"
export default function Kayon({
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
    <div
      className="relative"
      style={{ background: `url("${ASET}/truntum.webp") center top / 180px` }}
    >
      <section className="relative overflow-clip px-6 pt-14 pb-16 text-center">
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-[-20%] top-0 h-190 bg-[radial-gradient(closest-side,rgb(240_170_80/0.42),transparent)]"
          animate={{ opacity: [0.8, 1, 0.86, 1, 0.8] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        {UNTAIAN.map((u) => (
          <motion.div
            key={u.sisi}
            aria-hidden="true"
            className={`absolute top-0 origin-top ${u.sisi}`}
            animate={{ rotate: [-2.5, 2.5, -2.5] }}
            transition={{
              duration: u.lama,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <UntaianMelati style={{ height: u.tinggi }} />
          </motion.div>
        ))}
        <div className="relative">
          <p className="text-lg">{susun.salam ?? "Sugeng rawuh"},</p>
          <p className="mx-auto max-w-[18ch] text-xl font-bold text-balance">
            {tamu}
          </p>
          <Gebyok
            foto={tema.foto}
            label="Foto pasangan"
            className="mt-5 w-[86%] max-w-90"
          />
          <h1
            className="mt-5 leading-[0.95]"
            style={{ ...huruf, fontSize: tema.ukuranNama * 1.5 }}
          >
            {wanita.panggilan}
            <br />
            &amp; {pria.panggilan}
          </h1>
          <p className="mt-4 text-lg font-semibold">
            {uraiTanggal(data.tanggal).panjang}
          </p>
          <p className="mx-auto mt-2 max-w-[30ch] whitespace-pre-line text-balance">
            {susun.pembuka ?? "Kami mengundangmu ke hari pernikahan kami."}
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
                  className="mt-8 text-[28px] leading-[1.22] text-balance"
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
      <Tancep tema={tema} wanita={wanita} pria={pria} penutup={susun.penutup} />
    </div>
  );
}
