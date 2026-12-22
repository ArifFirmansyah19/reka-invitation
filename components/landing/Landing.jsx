"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { posisiFoto } from "@/lib/foto";
import { ADMIN, tautanWhatsApp } from "@/lib/kontak";
import { cariLagu } from "@/lib/lagu";
import { TANGGAL_CONTOH } from "@/lib/tanggal";
import { TEMA, cariTema } from "@/lib/tema";
import {
  AWALAN_YOUTUBE,
  LAGU_BAWAAN,
  LAGU_YOUTUBE,
  idDariTautan,
} from "@/lib/youtube";
import ChatAdmin from "./ChatAdmin";
import Demo from "./Demo";
import DuaCara from "./DuaCara";
import Footer from "./Footer";
import Harga from "./Harga";
import Hero from "./Hero";
import Katalog from "./Katalog";
import PemutarYouTube from "./PemutarYouTube";
import RekaBooth from "./RekaBooth";
import {
  FOKUS,
  FOKUS_TERANG,
  JUDUL,
  TOMBOL_GARIS,
  TOMBOL_TERANG,
  WADAH,
} from "./gaya";
import useMusik from "./useMusik";

// Foto lama dibuang dari memori begitu diganti atau halaman ditutup
function useFotoSementara(foto, setFoto, setGeser) {
  const dipakai = useRef([]);
  useEffect(() => {
    dipakai.current
      .filter((lama) => !foto.some((f) => f.url === lama.url))
      .forEach((lama) => URL.revokeObjectURL(lama.url));
    dipakai.current = foto;
  }, [foto]);
  return (baru) => {
    setFoto(baru);
    setGeser(40);
  };
}

export default function Landing() {
  const [idTema, setIdTema] = useState(TEMA[0].id);
  const [isian, setIsian] = useState({
    wanita: "Naya",
    pria: "Raka",
    tanggal: TANGGAL_CONTOH,
    tamu: "Om Hendra",
  });
  const [foto, setFoto] = useState([]);
  const [geser, setGeser] = useState(40);
  const [lagu, setLagu] = useState(LAGU_BAWAAN);
  const [tautanLagu, setTautanLagu] = useState("");
  const [chatTerbuka, setChatTerbuka] = useState(false);
  // Menyimpan id tema yang sedang dibuka, jadi ganti tema otomatis kembali ke sampul
  const [temaTerbuka, setTemaTerbuka] = useState(null);

  const gantiFoto = useFotoSementara(foto, setFoto, setGeser);

  const tema = cariTema(idTema);
  // Kolom yang dikosongkan tetap menampilkan contoh, supaya undangan tidak rusak
  const pasangan = {
    wanita: isian.wanita.trim() || "Naya",
    pria: isian.pria.trim() || "Raka",
    tanggal: isian.tanggal || TANGGAL_CONTOH,
    foto: foto.map((f) => ({ url: f.url, posisi: posisiFoto(f, geser) })),
  };
  const terbuka = temaTerbuka === tema.id;
  const idVideo = lagu.startsWith(AWALAN_YOUTUBE)
    ? lagu.slice(AWALAN_YOUTUBE.length) || idDariTautan(tautanLagu)
    : null;
  const musik = useMusik({ lagu, idVideo, laguCadangan: tema.lagu });
  const pemutar = {
    idVideo,
    nyala: musik.nyala,
    onMulai: musik.nyalakan,
    onGagal: musik.saatVideoGagal,
  };
  const judulLagu = musik.pakaiVideo
    ? (LAGU_YOUTUBE.find((l) => l.id === idVideo)?.judul ?? "Lagu YouTube")
    : cariLagu(idVideo ? tema.lagu : lagu).judul;
  const whatsapp = tautanWhatsApp(ADMIN[0].whatsapp);

  return (
    <MotionConfig reducedMotion="user">
      <main className="leading-[1.55]">
        <Hero tema={tema} pasangan={pasangan} onPilih={setIdTema} />
        <Katalog pasangan={pasangan} onPilih={setIdTema} />
        <Demo
          tema={tema}
          isian={isian}
          pasangan={pasangan}
          onUbah={(nama, nilai) =>
            setIsian((lama) => ({ ...lama, [nama]: nilai }))
          }
          onPilih={setIdTema}
          foto={foto}
          geser={geser}
          onFoto={gantiFoto}
          onGeser={setGeser}
          lagu={lagu}
          onLagu={(id) => {
            setLagu(id);
            musik.nyalakan();
          }}
          tautanLagu={tautanLagu}
          onTautanLagu={setTautanLagu}
          idVideo={idVideo}
          pemutar={musik.pakaiVideo ? pemutar : null}
          pesanVideo={musik.pesanVideo}
          daftarGagal={musik.daftarGagal}
          terbuka={terbuka}
          onBuka={() => {
            setTemaTerbuka(tema.id);
            musik.nyalakan();
          }}
          onTutup={() => setTemaTerbuka(null)}
        />
        <DuaCara onChat={() => setChatTerbuka(true)} />
        <RekaBooth pasangan={pasangan} />
        <Harga />

        <section className="bg-ceri text-white">
          <div
            className={`${WADAH} flex flex-wrap items-center justify-between gap-x-12 gap-y-7 pt-14 pb-6 lg:pt-22 lg:pb-8`}
          >
            <h2 className={`${JUDUL} max-w-[18ch]`}>
              Masih ragu? Tanya admin dulu.
            </h2>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setChatTerbuka(true)}
                className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}
              >
                Mulai chat
              </button>
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${TOMBOL_GARIS} ${FOKUS_TERANG}`}
                >
                  Buka WhatsApp
                </a>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer whatsapp={whatsapp} onChat={() => setChatTerbuka(true)} />

      {/* Di luar undangan, video lagunya tampil kecil di atas tombol musik */}
      {musik.nyala && musik.pakaiVideo && !terbuka && (
        <motion.div
          data-musik
          initial={{ y: 24 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.3 }}
          className={`fixed bottom-20 left-4 z-30 overflow-hidden rounded-lg border-[1.5px] border-tinta ${chatTerbuka ? "" : "lg:right-4 lg:left-auto"}`}
        >
          <PemutarYouTube
            key={idVideo}
            {...pemutar}
            className="size-50 sm:w-75 lg:w-50"
          />
        </motion.div>
      )}

      <button
        type="button"
        data-musik
        aria-pressed={musik.nyala}
        title={judulLagu}
        onClick={musik.nyala ? musik.matikan : musik.cobaLagi}
        className={`fixed bottom-4 left-4 z-30 inline-flex min-h-14 min-w-14 cursor-pointer items-center justify-center gap-2.5 rounded-full border-[1.5px] border-tinta bg-white font-bold sm:px-5 ${FOKUS}`}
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
          <path d="M7 15V4l10-2v11" />
          <circle cx="4.5" cy="15" r="2.5" />
          <circle cx="14.5" cy="13" r="2.5" />
        </svg>
        <span className="max-sm:sr-only">
          {musik.nyala ? "Matikan musik" : "Putar musik"}
        </span>
      </button>

      <ChatAdmin terbuka={chatTerbuka} onGanti={setChatTerbuka} />
    </MotionConfig>
  );
}
