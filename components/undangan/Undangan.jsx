"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { JENIS_BERHENTI, JENIS_BUNYI } from "@/lib/kabarMusik";
import { rupiah } from "@/lib/paket";
import Kelopak from "@/components/landing/Kelopak";
import PemutarYouTube from "@/components/landing/PemutarYouTube";
import Sampul from "@/components/landing/Sampul";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import useMusik from "@/components/landing/useMusik";
import { sembunyikanIsi } from "@/lib/susun";
import { AWALAN_YOUTUBE } from "@/lib/youtube";
import { uraiTanggal } from "@/lib/tanggal";
import { LogoResmi } from "./KartuHadiah";
import { HitungMundur, Kutipan, Mempelai, Penutup, Sapaan } from "./Bagian";
import Anggrek from "./Anggrek";
import { WarnaGambar } from "./GambarTema";
import { HubungiReka } from "./BagianSeulanga";
import Gulir from "./Gulir";
import Kayon, { BukaKayon } from "./Kayon";
import Linimasa from "./Linimasa";
import Obrolan from "./Obrolan";
import PanelSamping from "./PanelSamping";
import Penuh from "./Penuh";
import Playlist from "./Playlist";
import { bagianBiasa } from "./Rangkai";
import Regol, { BukaRegol } from "./Regol";
import Seulanga, { SampulSeulanga } from "./Seulanga";
import Susun from "./Susun";
import TamanSari, { BukaTaman } from "./TamanSari";
import Tayang from "./Tayang";
import Temaram, { SampulTemaram } from "./Temaram";
import TitipSuara from "./TitipSuara";
import TombolBuka, { KepadaTamu } from "./TombolBuka";

// Baru dimuat saat photobooth-nya dibuka
const BoothLayar = dynamic(() => import("@/components/booth/BoothLayar"), {
  ssr: false,
});

// Susunan isi khusus. Tema lain memakai susunan biasa di bawah.
const SUSUNAN = {
  penuh: Penuh,
  kayon: Kayon,
  regol: Regol,
  tamansari: TamanSari,
  seulanga: Seulanga,
  playlist: Playlist,
  gulir: Gulir,
  linimasa: Linimasa,
  tayang: Tayang,
  obrolan: Obrolan,
  temaram: Temaram,
  anggrek: Anggrek,
};
// Tema yang memasang tombol "Pesan tema ini" di tempatnya sendiri
const PEMUTAR_SENDIRI = new Set(["playlist", "tayang", "obrolan"]);
// Adegan yang main di atas sampul saat undangan dibuka
const PEMBUKA = { kayon: BukaKayon, regol: BukaRegol, tamansari: BukaTaman };

// Sampul satu layar penuh yang mengatur gerakannya sendiri
const SAMPUL_PENUH = { seulanga: SampulSeulanga, temaram: SampulTemaram };
// Kontak Reka di ujung bawah halaman
const KAKI = { seulanga: HubungiReka };

// booth berisi link RekaBooth kalau pasangannya memakainya.
// suara berisi alamat kirim pesan suara, juga kalau dipakai.
// langsung melewati sampul, dipakai pratinjau di Mode Susun.
// kontak berisi kontak Reka untuk bagian paling bawah.
// slug diisi untuk undangan asli yang dibuka tamu. pratinjau untuk admin.
export default function Undangan({
  tema,
  data: asli,
  tamu,
  dalamBingkai,
  langsung = false,
  slug,
  pratinjau,
  booth,
  suara,
  kontak,
}) {
  const [terbuka, setTerbuka] = useState(langsung);
  const data = sembunyikanIsi(asli);
  const [berfoto, setBerfoto] = useState(false);
  const idVideo = tema.nilaiLagu.startsWith(AWALAN_YOUTUBE)
    ? tema.nilaiLagu.slice(AWALAN_YOUTUBE.length)
    : null;
  const musik = useMusik({
    lagu: tema.nilaiLagu,
    idVideo,
    laguCadangan: tema.lagu,
  });
  const { nyala: berbunyi, berhentiDulu } = musik;
  // Di dalam bingkai: lagu halaman luarnya mengalah selama undangan ini
  // berbunyi, dan lanjut lagi setelah undangannya ditutup
  useEffect(() => {
    if (dalamBingkai && berbunyi)
      window.parent.postMessage(
        { jenis: JENIS_BUNYI, bunyi: true },
        window.location.origin,
      );
  }, [dalamBingkai, berbunyi]);
  useEffect(() => {
    if (!dalamBingkai) return;
    const { origin } = window.location;
    const terima = (e) => {
      if (e.origin === origin && e.data?.jenis === JENIS_BERHENTI)
        berhentiDulu();
    };
    window.addEventListener("message", terima);
    return () => {
      window.removeEventListener("message", terima);
      window.parent.postMessage({ jenis: JENIS_BUNYI, bunyi: false }, origin);
    };
  }, [dalamBingkai, berhentiDulu]);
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
  // Tombol kembali di HP menutup photobooth, bukan keluar dari undangan
  const bukaFoto = () => {
    window.history.pushState({ ...window.history.state, foto: 1 }, "");
    setBerfoto(true);
  };
  useEffect(() => {
    if (!berfoto) return;
    const tutup = () => setBerfoto(false);
    window.addEventListener("popstate", tutup);
    return () => window.removeEventListener("popstate", tutup);
  }, [berfoto]);
  const { wanita, pria } = data;
  const tanggal = uraiTanggal(data.tanggal);
  const gayaNama = { fontFamily: tema.font, color: tema.aksen };

  const titipSuara = (demo || suara) && (
    <TitipSuara
      tema={tema}
      data={data}
      tamu={tamu}
      slug={slug}
      // "coba": di pratinjau rekamannya tidak dikirim
      alamat={suara === "coba" ? undefined : suara}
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

  const pakai = demo && !dalamBingkai && (
    <Link
      href={`/register?lanjut=${encodeURIComponent(`/user/buat?tema=${tema.id}`)}`}
      className={`inline-flex min-h-13 flex-col justify-center rounded-full bg-tinta px-5.5 py-1.5 text-center leading-tight font-bold text-white ring-[1.5px] ring-white ${FOKUS_TERANG}`}
    >
      Pesan tema ini
      {tema.tarif && (
        <span className="text-sm font-medium">
          {tema.tarif.kelas.nama}, {rupiah(tema.tarif.harga)}
        </span>
      )}
    </Link>
  );

  return (
    <LogoResmi value={kontak?.logo}>
      <WarnaGambar value={tema.warnaGambar}>
        <MotionConfig reducedMotion="user">
          {dalamBingkai && <style>{"html{scrollbar-width:none}"}</style>}
          <div
            className="min-h-dvh leading-[1.55] text-white lg:flex"
            style={{ ...tema.warna, backgroundColor: tema.gelap }}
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

            <main
              className="relative mx-auto min-h-dvh w-full max-w-120 lg:mx-0"
              // Ajakan RekaBooth di dalam undangan membuka photobooth di sini juga
              onClick={(e) => {
                if (
                  e.ctrlKey ||
                  e.metaKey ||
                  !e.target.closest('a[href^="/booth/"]')
                )
                  return;
                e.preventDefault();
                bukaFoto();
              }}
            >
              {terbuka && (
                <PanelSamping
                  tema={tema}
                  musik={musik}
                  onFoto={
                    (!slug || booth) && pratinjau !== "pemesan" && bukaFoto
                  }
                />
              )}
              {terbuka && Isi && (
                <Isi
                  tema={tema}
                  data={data}
                  tamu={tamu}
                  slug={slug}
                  booth={booth}
                  pemutar={pemutar}
                  titipSuara={titipSuara}
                  musik={musik}
                  pakai={pakai}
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
                    <p>
                      <Sapaan data={data} tamu={tamu} />
                    </p>
                    <h1
                      className="mt-7 leading-[1.15]"
                      style={{ ...gayaNama, fontSize: tema.ukuranNama * 1.25 }}
                    >
                      {wanita.panggilan} &amp; {pria.panggilan}
                    </h1>
                    <p className="mt-4 text-lg font-semibold">
                      {tanggal.panjang}
                    </p>
                  </div>
                  <Susun
                    tema={tema}
                    data={data}
                    isi={{
                      mundur: <HitungMundur tema={tema} data={data} />,
                      kutipan: <Kutipan tema={tema} data={data} />,
                      mempelai: <Mempelai tema={tema} data={data} />,
                      ...bagianBiasa({ tema, data, slug, booth, titipSuara }),
                    }}
                  />
                  <Penutup tema={tema} data={data} />
                </>
              )}

              {terbuka && Pembuka && !langsung && <Pembuka tema={tema} />}
              {SampulPenuh && !langsung && (
                <SampulPenuh
                  tema={tema}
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
                        // Pintu Regol harus diam, karena adegan pembukanya
                        // melanjutkan dari posisi itu
                        hidup={tema.susunan !== "regol"}
                        langsung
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

              {terbuka && pakai && !PEMUTAR_SENDIRI.has(tema.susunan) && (
                <div className="sticky bottom-4 z-10 flex h-0 items-end justify-end px-4">
                  {pakai}
                </div>
              )}
              {/* Di bawah tombol melayang, jadi tidak pernah tertutup olehnya */}
              {terbuka && Kaki && <Kaki kontak={kontak} />}
            </main>
            <AnimatePresence>
              {berfoto && (
                <BoothLayar
                  data={data}
                  tamu={tamu}
                  slug={slug}
                  onTutup={() => window.history.back()}
                />
              )}
            </AnimatePresence>
          </div>
        </MotionConfig>
      </WarnaGambar>
    </LogoResmi>
  );
}
