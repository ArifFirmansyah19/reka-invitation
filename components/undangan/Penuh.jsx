"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { uraiTanggal } from "@/lib/tanggal";
import { lebarGeser, useRasio } from "./FotoUtuh";
import NamaLengkap from "./NamaLengkap";
import { Instagram, Sapaan, tautanKalender, useSisaWaktu } from "./Bagian";
import { bagianBiasa } from "./Rangkai";
import Susun from "./Susun";
import AyatArab, { adaKutipan, pakaiArti } from "./AyatArab";

// Satu kuntum melati dan benangnya, diulang ke bawah menjadi untaian
const MELATI = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="34" height="58" viewBox="0 0 34 58"><path d="M17 0v58" stroke="#8FA06B" stroke-width="1.4"/><g fill="#FFFDF4" stroke="#D9D2B0" stroke-width=".6"><path d="M17 4c5 3 6 9 0 14c-6-5-5-11 0-14z"/><path d="M15 16c-1 6-6 8-12 5c1-6 6-9 12-5z"/><path d="M19 16c1 6 6 8 12 5c-1-6-6-9-12-5z"/><path d="M17 33c4 3 5 8 0 12c-5-4-4-9 0-12z"/><path d="M16 44c-2 5-6 6-10 3c1-5 5-6 10-3z"/><path d="M18 44c2 5 6 6 10 3c-1-5-5-6-10-3z"/></g><circle cx="17" cy="19" r="2" fill="#E9C95B"/><circle cx="17" cy="46" r="1.6" fill="#E9C95B"/></svg>',
)}")`;

export const UntaianMelati = ({ className = "", style }) => (
  <div
    aria-hidden="true"
    className={`w-8.5 bg-repeat-y ${className}`}
    style={{ backgroundImage: MELATI, ...style }}
  />
);

// Satu layar penuh foto. Fotonya merapat perlahan saat bagian ini terlihat.
function Layar({
  tema,
  foto,
  atas = false,
  tinggi = "min-h-svh",
  children,
  ...sisa
}) {
  return (
    <section
      className={`relative flex overflow-clip ${tinggi} ${atas ? "items-start" : "items-end"}`}
      {...sisa}
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: foto }}
        initial={{ scale: 1.1 }}
        whileInView={{ scale: 1 }}
        viewport={{ amount: 0.25 }}
        transition={{ duration: 7, ease: "easeOut" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to ${atas ? "bottom" : "top"}, ${tema.gelap} 4%, color-mix(in srgb, ${tema.gelap} 72%, transparent) 30%, transparent 66%)`,
        }}
      />
      <div
        className={`relative w-full pr-6 pl-15 ${atas ? "pt-20 pb-10" : "pt-10 pb-24"}`}
      >
        {children}
      </div>
    </section>
  );
}

function Orang({ tema, foto, orang, sapaan }) {
  return (
    <Layar tema={tema} foto={foto}>
      <p className="text-lg">{sapaan}</p>
      <h2
        className="mt-1 text-[42px] leading-[1.04] text-balance"
        style={{ fontFamily: tema.font, color: tema.aksen }}
      >
        <NamaLengkap nama={orang.lengkap} />
      </h2>
      <p className="mt-3 max-w-[30ch]">{orang.keluarga}</p>
      <Instagram nama={orang.instagram} />
    </Layar>
  );
}

function Mundur({ tema, foto, data }) {
  const sisa = useSisaWaktu(data);
  return (
    <Layar tema={tema} foto={foto} aria-label="Hitung mundur">
      <p
        className="text-[34px] leading-tight"
        style={{ fontFamily: tema.font, color: tema.aksen }}
      >
        Menuju hari kami
      </p>
      <div role="timer" className="mt-5 grid grid-cols-4">
        {sisa.map(([nama, nilai]) => (
          <p key={nama}>
            <span className="block text-[38px] leading-none font-extrabold tracking-[-0.03em] tabular-nums">
              {nilai}
            </span>
            {nama}
          </p>
        ))}
      </div>
      <a
        href={tautanKalender(data)}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-7 inline-flex min-h-13 items-center rounded px-6 font-bold ${FOKUS_TERANG}`}
        style={{ backgroundColor: tema.aksen, color: tema.gelap }}
      >
        Simpan ke kalender
      </a>
    </Layar>
  );
}

function GaleriGeser({ foto }) {
  const rasio = useRasio(foto);
  return (
    <section aria-label="Galeri foto" className="py-4">
      <ul className="flex snap-x snap-mandatory [scrollbar-width:none] items-center gap-3 overflow-x-auto pr-6 pl-15">
        {foto.map((f, i) => (
          <li
            key={i}
            role="img"
            aria-label={`Foto ${i + 1} dari ${foto.length}`}
            className="shrink-0 snap-center"
            style={{ ...lebarGeser(rasio[i]), background: f }}
          />
        ))}
      </ul>
    </section>
  );
}

// Kalau fotonya cuma satu, tiap bagian memakai potongan yang berbeda
export const potongan = (foto, x, y, besar) =>
  foto.replace(/\S+ \S+ \/ cover$/, `${x}% ${y}% / auto ${besar}%`);

// Dipakai tema dengan susunan "penuh". pemutar berisi video YouTube kalau
// lagunya dari sana, karena videonya harus tetap terlihat.
export default function Penuh({
  tema,
  data,
  tamu,
  slug,
  booth,
  pemutar,
  titipSuara,
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const potong = useTransform(
    scrollYProgress,
    (p) => `inset(0 0 ${(1 - (0.05 + p * 0.95)) * 100}% 0)`,
  );
  const { wanita, pria, kutipan } = data;
  const galeri = tema.galeri;
  const pilih = (bagian, ...calon) =>
    calon.find(Boolean) ?? potongan(tema.foto, ...bagian);
  const nama = (
    <>
      {wanita.panggilan}
      <br />
      &amp; {pria.panggilan}
    </>
  );
  // Bagian yang sama dengan tema lain digeser supaya tidak tertutup melati
  return (
    <div ref={ref} className="relative [&_section]:scroll-mt-0">
      <motion.div
        className="pointer-events-none absolute inset-y-0 left-2.5 z-10"
        style={{ clipPath: potong }}
      >
        <UntaianMelati className="h-full" />
      </motion.div>

      <Layar tema={tema} foto={tema.foto}>
        <p className="max-w-[26ch] text-lg">
          <Sapaan data={data} tamu={tamu} />
        </p>
        <h1
          className="mt-4 leading-[0.98]"
          style={{
            fontFamily: tema.font,
            color: tema.aksen,
            fontSize: tema.ukuranNama * 1.45,
          }}
        >
          {nama}
        </h1>
        <p className="mt-5 text-lg font-semibold">
          {uraiTanggal(data.tanggal).panjang}
        </p>
      </Layar>
      {pemutar}
      <Susun
        tema={tema}
        data={data}
        isi={{
          ...Object.fromEntries(
            Object.entries(
              bagianBiasa({ tema, data, slug, booth, titipSuara }),
            ).map(([id, isi]) => [
              id,
              isi && <div className="[&_section]:pl-15">{isi}</div>,
            ]),
          ),
          kutipan: adaKutipan(kutipan) && (
            <Layar tema={tema} foto={pilih([50, 100, 135], galeri[0])} atas>
              <blockquote>
                <AyatArab k={kutipan} warna={tema.aksen} className="pr-8" />
                {pakaiArti(kutipan) && (
                  <p
                    className="text-[27px] leading-[1.28] text-balance"
                    style={{ fontFamily: tema.font, color: tema.aksen }}
                  >
                    {kutipan.teks}
                  </p>
                )}
                {kutipan.sumber && (
                  <footer className="mt-4">{kutipan.sumber}</footer>
                )}
              </blockquote>
            </Layar>
          ),
          mempelai: (
            <>
              {" "}
              <Orang
                tema={tema}
                foto={pilih([50, 0, 104], tema.mempelai[0], galeri[1])}
                orang={wanita}
                sapaan="Mempelai wanita"
              />
              <Orang
                tema={tema}
                foto={pilih([50, 30, 116], tema.mempelai[1], galeri[2])}
                orang={pria}
                sapaan="Mempelai pria"
              />
            </>
          ),
          mundur: (
            <Mundur
              tema={tema}
              foto={pilih([50, 60, 125], galeri[1], galeri[0])}
              data={data}
            />
          ),
          galeri: galeri.length > 0 && (
            <GaleriGeser foto={[tema.foto, ...galeri]} />
          ),
        }}
      />
      <Layar tema={tema} foto={tema.foto}>
        <p className="max-w-[26ch] text-lg whitespace-pre-line">
          {data.susun?.penutup ??
            "Terima kasih sudah jadi bagian dari cerita kami."}
        </p>
        <p
          className="mt-4 text-[50px] leading-[0.98]"
          style={{ fontFamily: tema.font, color: tema.aksen }}
        >
          {nama}
        </p>
        <a
          href="/"
          target="_top"
          className={`mt-8 inline-flex min-h-11 items-center underline underline-offset-4 ${FOKUS_TERANG}`}
        >
          Dibuat dengan Reka
        </a>
      </Layar>
    </div>
  );
}
