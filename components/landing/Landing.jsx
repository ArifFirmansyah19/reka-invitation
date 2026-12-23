"use client";

import { LifeBuoy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { Tanya } from "@/components/Bantuan";
import { useKatalog } from "@/components/Katalog";
import { isiBantuan } from "@/lib/bantuan";
import { posisiFoto } from "@/lib/foto";
import { tautanWhatsApp } from "@/lib/kontak";
import { cariLagu } from "@/lib/lagu";
import { TANGGAL_CONTOH } from "@/lib/tanggal";
import { AWALAN_YOUTUBE, idDariTautan } from "@/lib/youtube";
import ChatAdmin from "./ChatAdmin";
import CobaDulu from "./CobaDulu";
import Demo from "./Demo";
import PitaPromo from "@/components/PitaPromo";
import DuaCara from "./DuaCara";
import Footer from "./Footer";
import Harga from "./Harga";
import Hero from "./Hero";
import Katalog from "./Katalog";
import Kepala from "./Kepala";
import PemutarYouTube from "./PemutarYouTube";
import RekaBooth from "./RekaBooth";
import UntukPengantin from "./UntukPengantin";
import {
  FOKUS,
  FOKUS_TERANG,
  JUDUL,
  TAUTAN,
  TOMBOL_GARIS,
  TOMBOL_TERANG,
  WADAH,
} from "./gaya";
import useMusik from "./useMusik";
import Ringkas from "./Ringkas";

const CONTOH = {
  wanita: "Naya",
  pria: "Raka",
  tanggal: TANGGAL_CONTOH,
};
const KOSONG = {
  isian: { ...CONTOH, tamu: "Om Hendra" },
  foto: [],
  geser: 40,
};

// Pertanyaan yang paling menentukan jadi tidaknya memesan
const TANYA = ["cara-bayar", "coba-tema", "dibuatkan", "masa-aktif", "wa"];

// Isian dan foto disimpan terpisah untuk tiap tema, jadi mencoba satu tema tidak
// mengubah tema lainnya.
function useCobaan(idTema) {
  const [semua, setSemua] = useState({});
  const dipakai = useRef([]);
  // Foto lama dibuang dari memori begitu tidak dipakai tema mana pun
  useEffect(() => {
    const kini = Object.values(semua).flatMap((c) => c.foto.map((f) => f.url));
    dipakai.current
      .filter((url) => !kini.includes(url))
      .forEach((url) => URL.revokeObjectURL(url));
    dipakai.current = kini;
  }, [semua]);
  const ubah = (buat) =>
    setSemua((lama) => {
      const awal = lama[idTema] ?? KOSONG;
      return { ...lama, [idTema]: { ...awal, ...buat(awal) } };
    });
  return [semua[idTema] ?? KOSONG, ubah];
}

// Menu dan bagian paling atas berganti warna pada saat yang sama. Dipisah
// supaya bagian lain di halaman ini tidak ikut digambar ulang tiap 4 detik.
function Atas({ tema, onPilih, children }) {
  const [warna, setWarna] = useState(tema.gelap);
  return (
    <>
      <Kepala warna={warna} />
      <main className="leading-[1.55]">
        <Hero
          tema={tema}
          pasangan={CONTOH}
          onPilih={onPilih}
          onWarna={setWarna}
        />
        {children}
      </main>
    </>
  );
}

export default function Landing({ situs, kontak }) {
  const katalog = useKatalog();
  const [idTema, setIdTema] = useState(
    () => (katalog.tema.find((t) => t.siap) ?? katalog.tema[0]).id,
  );
  const [lagu, setLagu] = useState(katalog.laguBawaan);
  const [tautanLagu, setTautanLagu] = useState("");
  const [chatTerbuka, setChatTerbuka] = useState(false);
  // Menyimpan id tema yang sedang dibuka, jadi ganti tema otomatis kembali ke sampul
  const [temaTerbuka, setTemaTerbuka] = useState(null);

  const tema = katalog.tema.find((t) => t.id === idTema) ?? katalog.tema[0];
  const [{ isian, foto, geser }, ubahCobaan] = useCobaan(tema.id);
  // Kolom yang dikosongkan tetap menampilkan contoh, supaya undangan tidak rusak
  const pasangan = {
    wanita: isian.wanita.trim() || CONTOH.wanita,
    pria: isian.pria.trim() || CONTOH.pria,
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
  const judulPilihan = katalog.lagu.find((l) => l.nilai === lagu)?.judul;
  const judulLagu =
    idVideo && !musik.pakaiVideo
      ? cariLagu(tema.lagu).judul
      : (judulPilihan ?? "Lagu pilihanmu");
  const semuaTanya = isiBantuan(katalog).flatMap((k) => k.isi);
  const tanya = TANYA.map((id) => semuaTanya.find((t) => t.id === id)).filter(
    Boolean,
  );
  const whatsapp = tautanWhatsApp(katalog.admin[0].whatsapp);

  return (
    <MotionConfig reducedMotion="user">
      <PitaPromo {...katalog} />
      <Atas tema={tema} onPilih={setIdTema}>
        <CobaDulu
          pasangan={CONTOH}
          situs={situs}
          onPindah={musik.berhentiDulu}
        />
        <Katalog pasangan={CONTOH} />
        <Demo
          tema={tema}
          isian={isian}
          pasangan={pasangan}
          onUbah={(nama, nilai) =>
            ubahCobaan((lama) => ({
              isian: { ...lama.isian, [nama]: nilai },
            }))
          }
          onPilih={setIdTema}
          foto={foto}
          geser={geser}
          onFoto={(baru) => ubahCobaan(() => ({ foto: baru, geser: 40 }))}
          onGeser={(nilai) => ubahCobaan(() => ({ geser: nilai }))}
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
        <UntukPengantin />
        <RekaBooth pasangan={CONTOH} situs={situs} />
        <Harga />
        <section
          aria-labelledby="judul-tanya"
          className={`${WADAH} grid gap-x-16 gap-y-8 pb-18 lg:grid-cols-[1fr_1.6fr] lg:pb-28`}
        >
          <div>
            <h2 id="judul-tanya" className={JUDUL}>
              Masih ada yang bikin penasaran?
            </h2>
            <Link href="/bantuan" className={`mt-4 ${TAUTAN} ${FOKUS}`}>
              <LifeBuoy aria-hidden="true" size={18} />
              Lihat semua bantuan
            </Link>
          </div>
          <div className="border-t-2 border-tinta">
            {tanya.map((t) => (
              <Tanya key={t.id} t={t} />
            ))}
          </div>
        </section>

        <section className="bg-ceri text-white">
          <div
            className={`${WADAH} flex flex-wrap items-center justify-between gap-x-12 gap-y-8 py-14 lg:py-18`}
          >
            <div>
              <h2 className={`${JUDUL} max-w-[18ch]`}>
                Masih ragu? Ngobrol dulu saja.
              </h2>
              <p className="mt-4 max-w-[44ch] text-lg text-white/90">
                <Ringkas hp="Tidak harus jadi pesan.">
                  Tanya soal tema, harga, atau tanggalnya. Tidak harus jadi
                  pesan.
                </Ringkas>
              </p>
            </div>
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
      </Atas>

      <Footer kontak={kontak} />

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
        className={`fixed bottom-4 left-4 z-30 inline-flex min-h-13 min-w-13 cursor-pointer items-center justify-center gap-2.5 rounded-full border-[1.5px] border-tinta bg-white font-bold 2xl:px-5 ${FOKUS}`}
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
        <span className="max-2xl:sr-only">
          {musik.nyala ? "Matikan musik" : "Putar musik"}
        </span>
      </button>

      <ChatAdmin terbuka={chatTerbuka} onGanti={setChatTerbuka} />
    </MotionConfig>
  );
}
