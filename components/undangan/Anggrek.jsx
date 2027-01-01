"use client";

import { cloneElement } from "react";
import { motion } from "motion/react";
import { LuruhAnggrek, gaya } from "@/components/landing/GerakSampul";
import { uraiTanggal } from "@/lib/tanggal";
import SusunUtuh, { useRasio } from "./FotoUtuh";
import {
  Busana,
  Cerita,
  HitungMundur,
  Instagram,
  Kutipan,
  Penutup,
  Sapaan,
  Siaran,
  Turut,
  Ucapan,
} from "./Bagian";
import { bagianBiasa } from "./Rangkai";
import Susun from "./Susun";
import NamaLengkap from "./NamaLengkap";

const ANGGREK = "var(--w-6b2337,#6B2337)";
// Bagian bertulisan dirapatkan, supaya tidak ada ruang kosong yang panjang
const RAPAT = "[&>section]:py-10!";
const HALUS = [0.16, 0.84, 0.3, 1];

// Rangkaian anggrek masuk seperti disandarkan ke tepi layar, lalu berayun pelan.
// balik: dicerminkan, untuk sisi sebelahnya. Yang dipantau pembungkusnya, karena
// bunganya sendiri mulai dari luar layar.
function Rangkai({ nama, className, balik = false, tunda = 0 }) {
  const juntai = nama === "juntai";
  return (
    <motion.div
      aria-hidden="true"
      initial="jauh"
      whileInView="dekat"
      viewport={{ once: true, amount: 0.15 }}
      className={`pointer-events-none absolute ${className}`}
    >
      <motion.div
        variants={{
          jauh: { opacity: 0, rotate: balik ? 9 : -9, x: balik ? 46 : -46 },
          dekat: { opacity: 1, rotate: 0, x: 0 },
        }}
        transition={{ duration: 2, delay: tunda, ease: HALUS }}
        className={`drop-shadow-[0_10px_14px_rgb(74_26_40/0.22)] ${balik ? "-scale-x-100" : ""}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/tema/anggrek/${nama}.webp`}
          alt=""
          className={`w-full max-w-none ${juntai ? `mask-[linear-gradient(#000_84%,transparent_99%)] ${gaya.anggrek}` : gaya.anggrekAtas}`}
        />
      </motion.div>
    </motion.div>
  );
}

const muncul = (tunda = 0) => ({
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 1.1, delay: tunda, ease: HALUS },
});

// Foto berbingkai lengkung dengan garis tipis di luarnya
function Lengkung({ foto, alt, className = "", tunda = 0, children }) {
  return (
    <motion.div {...muncul(tunda)} className={`relative ${className}`}>
      <span
        aria-hidden="true"
        className="absolute -inset-2.5 rounded-t-full border border-current/35"
      />
      <div className="overflow-hidden rounded-t-full">
        <motion.div
          role="img"
          aria-label={alt}
          initial={{ scale: 1.16 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 2.4, delay: tunda, ease: HALUS }}
          className="aspect-3/4"
          style={{ background: foto }}
        />
      </div>
      {children}
    </motion.div>
  );
}

function Mempelai({ tema, orang, foto, kanan }) {
  return (
    <div className={kanan ? "text-right" : ""}>
      <Lengkung
        foto={foto}
        alt={`Foto ${orang.panggilan}`}
        className={`w-[62%] ${kanan ? "ml-auto" : ""}`}
      >
        <Rangkai
          nama="juntai"
          balik={!kanan}
          tunda={0.25}
          className={`-bottom-10 w-[64%] ${kanan ? "-left-[60%]" : "-right-[60%]"}`}
        />
      </Lengkung>
      <motion.div {...muncul(0.15)} className="mt-9">
        <h2
          className="text-[34px] leading-[1.12] text-balance"
          style={{ fontFamily: tema.font, color: ANGGREK }}
        >
          <NamaLengkap nama={orang.lengkap} />
        </h2>
        <p className="mt-2">{orang.keluarga}</p>
        <Instagram nama={orang.instagram} />
      </motion.div>
    </div>
  );
}

// Isi tema Bunga: kertas merah muda pucat, anggrek bulan putih di tepinya
export default function Anggrek({
  tema: asli,
  data,
  tamu,
  slug,
  booth,
  pemutar,
  titipSuara,
}) {
  // Potongan bawaan memakai aksen untuk judul dan pita, gelap untuk isinya
  const tema = { ...asli, aksen: ANGGREK, gelap: "var(--w-f7ece8,#F7ECE8)" };
  const { wanita, pria } = data;
  const [besar, ...galeri] = asli.galeri.length ? asli.galeri : [asli.foto];
  const [rasioBesar] = useRasio([besar]);
  return (
    <div
      className={`@container overflow-x-clip bg-[linear-gradient(var(--w-f3e6e1,#F3E6E1),#E8D0C9_30%,#F1E2DC_55%,var(--w-e3c6be,#E3C6BE))] text-[color:var(--w-4a2430,#4A2430)] [&_:focus-visible]:outline-[color:var(--w-6b2337,#6B2337)]! [&_li]:border-current/20! ${gaya.gerak}`}
    >
      <section className="relative flex min-h-svh flex-col items-center px-6 pt-32 pb-14 text-center">
        <LuruhAnggrek />
        <motion.p {...muncul(0.5)} className="max-w-[24ch] text-balance">
          <Sapaan data={data} tamu={tamu} />
        </motion.p>
        <Lengkung
          foto={asli.foto}
          alt="Foto pasangan"
          tunda={0.2}
          className="mt-10 w-[66%]"
        />
        <motion.h1
          {...muncul(0.7)}
          className="mt-12 leading-[1.05] tracking-[-0.02em] wrap-anywhere"
          style={{
            fontFamily: asli.font,
            fontSize: asli.ukuranNama * 1.3,
            color: ANGGREK,
          }}
        >
          {wanita.panggilan}
          <br />
          &amp; {pria.panggilan}
        </motion.h1>
        <motion.p {...muncul(0.85)} className="mt-5 text-lg font-semibold">
          {uraiTanggal(data.tanggal).panjang}
        </motion.p>
        <Rangkai
          nama="lengkung"
          balik
          tunda={0.3}
          className="-top-7 -right-[20%] w-[54%] -scale-x-100"
        />
        <Rangkai
          nama="juntai"
          tunda={0.55}
          className="top-[37%] -left-[17%] w-[50%]"
        />
      </section>
      {pemutar}
      <Susun
        tema={tema}
        data={data}
        isi={{
          ...bagianBiasa({ tema, data, slug, booth, titipSuara: null }),
          mundur: <HitungMundur tema={tema} data={data} />,
          kutipan: (
            <div className="[&_blockquote]:text-center">
              <Kutipan tema={tema} data={data} />
            </div>
          ),
          mempelai: (
            <section className="relative flex flex-col gap-20 px-6 pt-10 pb-20">
              <Mempelai tema={asli} orang={wanita} foto={asli.mempelai[0]} />
              <Mempelai
                tema={asli}
                orang={pria}
                foto={asli.mempelai[1]}
                kanan
              />
            </section>
          ),
          turut: (
            <div className={`relative pt-16 ${RAPAT}`}>
              <Rangkai
                nama="lengkung"
                className="-top-10 -left-[20%] w-[66%]"
              />
              <Turut tema={tema} data={data} />
            </div>
          ),
          busana: (
            <div className={RAPAT}>
              <Busana tema={tema} data={data} />
            </div>
          ),
          cerita: data.cerita.length > 0 && (
            <div className={RAPAT}>
              <Cerita tema={tema} data={data} />
            </div>
          ),
          galeri: (
            <section
              aria-label="Galeri foto"
              className="relative px-6 pt-8 pb-10"
            >
              <motion.div
                {...muncul()}
                role="img"
                aria-label="Foto 1"
                className="mb-3 rounded-t-full"
                style={{ background: besar, aspectRatio: rasioBesar }}
              />
              <SusunUtuh
                foto={galeri}
                jarak={12}
                gambarkan={(gambar, i, bentuk, urutan) => (
                  <motion.div
                    key={i}
                    {...muncul(urutan * 0.12)}
                    role="img"
                    aria-label={`Foto ${i + 2}`}
                    style={{ ...bentuk, background: gambar }}
                  />
                )}
              />
              <Rangkai
                nama="lengkung"
                balik
                className="top-0 -right-[22%] w-[62%] -scale-x-100"
              />
            </section>
          ),
          ucapan: (
            <div className={RAPAT}>
              <Ucapan tema={tema} data={data} slug={slug} />
            </div>
          ),
          suara: titipSuara && (
            <div className={RAPAT}>{cloneElement(titipSuara, { tema })}</div>
          ),
          siaran: (
            <div className={RAPAT}>
              <Siaran tema={tema} data={data} />
            </div>
          ),
        }}
      />
      <div className="relative">
        <LuruhAnggrek jumlah={3} />
        <Rangkai nama="lengkung" className="-top-12 -left-[14%] w-[64%]" />
        <div className="relative pt-16">
          <Penutup tema={tema} data={data} />
        </div>
      </div>
    </div>
  );
}
