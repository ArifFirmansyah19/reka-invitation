"use client";

import { House } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { rupiah } from "@/lib/paket";
import Kelopak from "@/components/landing/Kelopak";
import PemutarYouTube from "@/components/landing/PemutarYouTube";
import Sampul from "@/components/landing/Sampul";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import useMusik from "@/components/landing/useMusik";
import { AWALAN_YOUTUBE } from "@/lib/youtube";
import { uraiTanggal } from "@/lib/tanggal";
import {
  Acara,
  AjakBooth,
  Amplop,
  Busana,
  Cerita,
  Galeri,
  HitungMundur,
  Kutipan,
  Mempelai,
  Penutup,
  Siaran,
  Turut,
  Ucapan,
} from "./Bagian";
import { HubungiReka } from "./BagianSeulanga";
import Kayon, { BukaKayon } from "./Kayon";
import Penuh from "./Penuh";
import Regol, { BukaRegol } from "./Regol";
import Seulanga, { SampulSeulanga } from "./Seulanga";
import TamanSari, { BukaTaman } from "./TamanSari";
import TitipSuara from "./TitipSuara";
import TombolBuka, { KepadaTamu } from "./TombolBuka";

// Susunan isi khusus. Tema lain memakai susunan biasa di bawah.
const SUSUNAN = {
  penuh: Penuh,
  kayon: Kayon,
  regol: Regol,
  tamansari: TamanSari,
  seulanga: Seulanga,
};
// Adegan yang main di atas sampul saat undangan dibuka
const PEMBUKA = { kayon: BukaKayon, regol: BukaRegol, tamansari: BukaTaman };

// Sampul satu layar penuh yang mengatur gerakannya sendiri
const SAMPUL_PENUH = { seulanga: SampulSeulanga };
// Kontak Reka di ujung bawah halaman
const KAKI = { seulanga: HubungiReka };

// booth berisi link RekaBooth kalau pasangannya memakainya.
// suara berisi alamat kirim pesan suara, juga kalau dipakai.
// kontak berisi kontak Reka untuk bagian paling bawah.
// slug diisi untuk undangan asli yang dibuka tamu. pratinjau untuk admin.
export default function Undangan({
  tema,
  data,
  tamu,
  dalamBingkai,
  slug,
  pratinjau,
  booth,
  suara,
  kontak,
}) {
  const [terbuka, setTerbuka] = useState(false);
  const idVideo = tema.nilaiLagu.startsWith(AWALAN_YOUTUBE)
    ? tema.nilaiLagu.slice(AWALAN_YOUTUBE.length)
    : null;
  const musik = useMusik({
    lagu: tema.nilaiLagu,
    idVideo,
    laguCadangan: tema.lagu,
  });
  const Isi = SUSUNAN[tema.susunan];
  const Pembuka = PEMBUKA[tema.susunan];
  const SampulPenuh = SAMPUL_PENUH[tema.susunan];
  const Kaki = KAKI[tema.susunan];
  const buka = () => {
    window.scrollTo(0, 0);
    setTerbuka(true);
    musik.nyalakan();
  };
  const demo = !slug && !pratinjau;
  const { wanita, pria } = data;
  const tanggal = uraiTanggal(data.tanggal);
  const gayaNama = { fontFamily: tema.font, color: tema.aksen };

  const titipSuara = (demo || suara) && (
    <TitipSuara
      tema={tema}
      data={data}
      tamu={tamu}
      slug={slug}
      alamat={suara}
      onJeda={musik.jeda}
    />
  );

  const pemutar = musik.pakaiVideo && (
    <PemutarYouTube
      idVideo={idVideo}
      nyala={musik.nyala}
      onMulai={musik.nyalakan}
      onGagal={musik.saatVideoGagal}
      className="aspect-video w-full"
    />
  );

  return (
    <MotionConfig reducedMotion="user">
      {dalamBingkai && <style>{"html{scrollbar-width:none}"}</style>}
      <div
        className="min-h-dvh leading-[1.55] text-white lg:flex"
        style={{ backgroundColor: tema.gelap }}
      >
        {/* Laptop: foto dan nama tetap di kiri, undangan bergulir di kanan */}
        <aside
          className="sticky top-0 hidden h-dvh flex-1 items-end p-15 lg:flex"
          style={{ background: tema.foto }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-80"
            style={{
              background: `linear-gradient(to top, ${tema.gelap}, transparent 62%)`,
            }}
          />
          <p
            className="relative text-[clamp(56px,6vw,104px)] leading-[1.1]"
            style={gayaNama}
          >
            {wanita.panggilan}
            <br />
            &amp; {pria.panggilan}
          </p>
        </aside>

        <main className="relative mx-auto min-h-dvh w-full max-w-120 lg:mx-0">
          {terbuka && Isi && (
            <Isi
              tema={tema}
              data={data}
              tamu={tamu}
              slug={slug}
              booth={booth}
              pemutar={pemutar}
              titipSuara={titipSuara}
              logo={kontak?.logo}
            />
          )}
          {terbuka && !Isi && (
            <>
              <div
                role="img"
                aria-label="Foto pasangan"
                className="h-[42svh] min-h-70"
                style={{ background: tema.foto }}
              />
              {pemutar}
              <div className="relative px-6 pt-12 pb-16 text-center">
                {tema.kelopak && <Kelopak warna={tema.kelopak} />}
                <p>Halo {tamu}, kami mengundangmu ke hari pernikahan kami.</p>
                <h1
                  className="mt-7 leading-[1.15]"
                  style={{ ...gayaNama, fontSize: tema.ukuranNama * 1.25 }}
                >
                  {wanita.panggilan} &amp; {pria.panggilan}
                </h1>
                <p className="mt-4 text-lg font-semibold">{tanggal.panjang}</p>
              </div>
              <HitungMundur tema={tema} data={data} />
              <Kutipan tema={tema} data={data} />
              <Mempelai tema={tema} data={data} />
              <Acara tema={tema} data={data} />
              <Turut tema={tema} data={data} />
              <Busana tema={tema} data={data} />
              {data.cerita.length > 0 && <Cerita tema={tema} data={data} />}
              <Galeri tema={tema} />
              {booth && <AjakBooth tema={tema} href={booth} />}
              <Ucapan tema={tema} data={data} slug={slug} />
              {titipSuara}
              <Siaran tema={tema} data={data} />
              <Amplop tema={tema} data={data} />
              <Penutup tema={tema} data={data} />
            </>
          )}

          {terbuka && Pembuka && <Pembuka tema={tema} />}
          {SampulPenuh && (
            <SampulPenuh
              data={data}
              tamu={tamu}
              terbuka={terbuka}
              onBuka={buka}
            />
          )}
          <AnimatePresence initial={false}>
            {!SampulPenuh && !terbuka && (
              <motion.div
                key="sampul"
                exit={Pembuka ? { opacity: 0 } : { y: "-100%" }}
                transition={
                  Pembuka
                    ? { duration: 0.7, delay: 0.35 }
                    : { duration: 0.8, ease: [0.6, 0, 0.2, 1] }
                }
                className="absolute inset-x-0 top-0 z-20 flex h-dvh flex-col items-center"
                style={{ backgroundColor: tema.gelap }}
              >
                <div className="w-[min(100%,calc((100dvh-128px)*9/16))]">
                  <Sampul
                    tema={tema}
                    lubang={tema.gelap}
                    wanita={wanita.panggilan}
                    pria={pria.panggilan}
                    tanggal={data.tanggal}
                    foto={tema.fotoSampul}
                  />
                </div>
                <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-4 text-center">
                  <KepadaTamu tamu={tamu} warna={tema.aksen} />
                  <TombolBuka
                    onClick={buka}
                    className={FOKUS_TERANG}
                    style={{ color: tema.aksen }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {terbuka && (
            <div className="sticky bottom-4 z-10 flex h-0 items-end justify-between px-4">
              <button
                type="button"
                data-musik
                aria-pressed={musik.nyala}
                aria-label={musik.nyala ? "Matikan musik" : "Putar musik"}
                onClick={musik.nyala ? musik.matikan : musik.cobaLagi}
                className={`grid size-13 cursor-pointer place-items-center rounded-full bg-white text-tinta ${FOKUS_TERANG}`}
              >
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  {musik.nyala ? (
                    <path d="M6.5 4v12M13.5 4v12" strokeWidth="3" />
                  ) : (
                    <path d="M6 3.5v13l10-6.5z" />
                  )}
                </svg>
              </button>
              {demo && !dalamBingkai && (
                <Link
                  href={`/register?lanjut=${encodeURIComponent(`/user/buat?tema=${tema.id}`)}`}
                  className={`inline-flex min-h-13 flex-col justify-center rounded-full py-1.5 text-center leading-tight bg-tinta px-5.5 font-bold text-white ring-[1.5px] ring-white ${FOKUS_TERANG}`}
                >
                  Pakai tema ini
                  {tema.tarif && (
                    <span className="text-sm font-medium">
                      {tema.tarif.kelas.nama}, {rupiah(tema.tarif.harga)}
                    </span>
                  )}
                </Link>
              )}
            </div>
          )}
          {/* Di bawah tombol melayang, jadi tidak pernah tertutup olehnya */}
          {terbuka && Kaki && <Kaki kontak={kontak} />}
        </main>

        {demo && !dalamBingkai && (
          <nav
            aria-label="Keluar dari demo"
            className={`fixed top-4 left-4 z-30 flex gap-2 ${terbuka ? "max-lg:absolute" : ""}`}
          >
            <Link
              href="/"
              aria-label="Home"
              title="Home"
              className={`grid size-11 place-items-center rounded-full bg-tinta text-white ring-[1.5px] ring-white ${FOKUS_TERANG}`}
            >
              <House aria-hidden="true" size={20} />
            </Link>
            <Link
              href={`/tema/${tema.id}`}
              className={`inline-flex min-h-11 items-center rounded-full bg-tinta px-4.5 font-semibold text-white ring-[1.5px] ring-white ${FOKUS_TERANG}`}
            >
              Kembali
            </Link>
          </nav>
        )}
      </div>
    </MotionConfig>
  );
}
