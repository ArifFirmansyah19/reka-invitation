"use client";

import { LifeBuoy } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Tanya } from "@/components/Bantuan";
import { useKatalog } from "@/components/Katalog";
import { useMusikSitus } from "@/components/Musik";
import { useKata } from "@/lib/bahasa";
import { isiBantuan } from "@/lib/bantuan";
import { tanyaInggris } from "@/lib/bantuanInggris";
import {
  adaIsinya,
  ambilDraf,
  bawaDariDepan,
  bukaCoba,
  saring,
} from "@/lib/draf";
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
import GaleryManten from "./GaleryManten";
import RekaBooth from "./RekaBooth";
import Testimoni from "./Testimoni";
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
import Ringkas from "./Ringkas";
import { hapusSesi, lihatSesi } from "@/lib/oyen/sesi";

// Kucing pemandunya baru dimuat saat mode tutor dibuka
const Tutor = dynamic(() => import("@/components/tutor/Tutor"), { ssr: false });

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

// Satu isian untuk semua tema. Begitu ada yang diubah, disimpan sebagai draf di
// perangkat pengunjung, jadi halaman tema, halaman coba, dan pesanannya memakai
// isian yang sama.
function useIsian(idTema) {
  const [isi, setIsi] = useState(KOSONG);
  const [diubah, setDiubah] = useState(false);
  const [tersimpan, setTersimpan] = useState(false);
  const dipakai = useRef([]);
  useEffect(() => {
    let batal = false;
    ambilDraf().then((d) => {
      if (batal || !d || !adaIsinya(saring(d.baris))) return;
      const { wanita, pria, tanggal_acara, isi: lama } = bukaCoba(d);
      const { utama, galeri } = lama.foto;
      setIsi({
        isian: { ...KOSONG.isian, wanita, pria, tanggal: tanggal_acara },
        foto: utama ? [utama, ...galeri] : [],
        geser: utama?.y ?? KOSONG.geser,
      });
      setTersimpan(true);
    });
    return () => {
      batal = true;
    };
  }, []);
  // Foto lama dibuang dari memori begitu tidak dipakai lagi
  useEffect(() => {
    const kini = isi.foto.map((f) => f.url);
    dipakai.current
      .filter((url) => !kini.includes(url))
      .forEach((url) => URL.revokeObjectURL(url));
    dipakai.current = kini;
  }, [isi.foto]);
  const bawa = useCallback(
    () => bawaDariDepan({ ...isi, idTema }),
    [isi, idTema],
  );
  useEffect(() => {
    if (!diubah) return;
    const jam = setTimeout(() => bawa().then(setTersimpan), 500);
    return () => clearTimeout(jam);
  }, [diubah, bawa]);
  const ubah = (buat) => {
    setDiubah(true);
    setIsi((lama) => ({ ...lama, ...buat(lama) }));
  };
  return { ...isi, ubah, bawa, tersimpan };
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
  const kata = useKata();
  const katalog = useKatalog();
  // Pemutarnya dipasang di luar halaman ini, jadi lagunya tetap jalan saat
  // pindah halaman
  const musik = useMusikSitus();
  const { atur } = musik;
  const [idTema, setIdTema] = useState(
    // Yang pertama terlihat Temaram. Kalau dimatikan, tema siap yang teratas.
    () =>
      (
        katalog.tema.find((t) => t.siap && t.id === "temaram") ??
        katalog.tema.find((t) => t.siap) ??
        katalog.tema[0]
      ).id,
  );
  const [lagu, setLagu] = useState(() => musik.lagu || katalog.laguBawaan);
  const [tautanLagu, setTautanLagu] = useState("");
  const [chatTerbuka, setChatTerbuka] = useState(false);
  // Menyimpan id tema yang sedang dibuka, jadi ganti tema otomatis kembali ke sampul
  const [temaTerbuka, setTemaTerbuka] = useState(null);

  const tema = katalog.tema.find((t) => t.id === idTema) ?? katalog.tema[0];
  const milik = useIsian(tema.id);
  const { foto, geser, ubah, bawa, tersimpan } = milik;
  // Selama mode tutor, namanya diganti contoh. Draf pengunjung tidak disentuh.
  const [tutor, setTutor] = useState(null);
  const [peraga, setPeraga] = useState(null);
  const temaKini = useRef(idTema);
  const temaAwal = useRef(null);
  useEffect(() => {
    temaKini.current = idTema;
  }, [idTema]);
  const isian = peraga ? { ...milik.isian, ...peraga } : milik.isian;
  useEffect(() => {
    const mulai = (lanjutan) => {
      hapusSesi();
      temaAwal.current = temaKini.current;
      setTutor(lanjutan?.ke >= 0 ? lanjutan : {});
    };
    window.addEventListener("reka:tutor", mulai);
    const alamat = new URL(window.location.href);
    let jam;
    if (alamat.searchParams.has("tutor")) {
      alamat.searchParams.delete("tutor");
      window.history.replaceState(null, "", alamat);
      jam = setTimeout(mulai, 600);
    } else {
      // Baru kembali dari halaman yang dibuka lewat Oyen
      const titipan = lihatSesi();
      if (titipan) jam = setTimeout(() => mulai(titipan), 350);
    }
    return () => {
      window.removeEventListener("reka:tutor", mulai);
      clearTimeout(jam);
    };
  }, []);
  // Di HP, tombol musik dan chat menepi saat digulir ke bawah supaya tidak
  // menutupi isian, lalu kembali saat digulir ke atas
  useEffect(() => {
    const akar = document.documentElement;
    let lalu = window.scrollY;
    const gulir = () => {
      const y = window.scrollY;
      if (Math.abs(y - lalu) < 12) return;
      akar.toggleAttribute("data-menepi", y > lalu && y > 240);
      lalu = y;
    };
    window.addEventListener("scroll", gulir, { passive: true });
    return () => {
      window.removeEventListener("scroll", gulir);
      akar.removeAttribute("data-menepi");
    };
  }, []);
  const gantiTema = useCallback(
    (n) => {
      const siap = katalog.tema.filter((t) => t.siap);
      setIdTema(siap[n % siap.length].id);
    },
    [katalog.tema],
  );
  const selesaiTutor = useCallback(() => {
    setTutor(null);
    setPeraga(null);
    if (temaAwal.current) setIdTema(temaAwal.current);
  }, []);
  // Lagunya berhenti dulu supaya suara Oyen terdengar jelas
  const { jeda } = musik;
  useEffect(() => {
    if (!tutor) return;
    jeda(true);
    return () => jeda(false);
  }, [tutor, jeda]);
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
  useEffect(() => {
    atur({ lagu, idVideo, laguCadangan: tema.lagu, judul: judulLagu });
  }, [atur, lagu, idVideo, tema.lagu, judulLagu]);

  const semuaTanya = kata.en
    ? tanyaInggris(katalog.paket)
    : isiBantuan(katalog).flatMap((k) => k.isi);
  const tanya = TANYA.map((id) => semuaTanya.find((t) => t.id === id)).filter(
    Boolean,
  );
  const whatsapp = tautanWhatsApp(katalog.admin[0].whatsapp);

  return (
    <MotionConfig reducedMotion="user">
      <PitaPromo {...katalog} en={kata.en} />
      <Atas tema={tema} onPilih={setIdTema}>
        <CobaDulu pasangan={CONTOH} situs={situs} />
        <Katalog pasangan={pasangan} />
        <Demo
          tema={tema}
          isian={isian}
          pasangan={pasangan}
          onUbah={(nama, nilai) =>
            ubah((lama) => ({
              isian: { ...lama.isian, [nama]: nilai },
            }))
          }
          onPilih={setIdTema}
          foto={foto}
          geser={geser}
          onFoto={(baru) => ubah(() => ({ foto: baru, geser: 40 }))}
          onGeser={(nilai) => ubah(() => ({ geser: nilai }))}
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
          tersimpan={tersimpan}
          bawa={bawa}
        />
        <DuaCara onChat={() => setChatTerbuka(true)} />
        <UntukPengantin />
        <RekaBooth pasangan={CONTOH} situs={situs} />
        <GaleryManten situs={situs} />
        <Harga />
        <section
          aria-labelledby="judul-tanya"
          className={`${WADAH} grid gap-x-16 gap-y-8 pb-18 lg:grid-cols-[1fr_1.6fr] lg:pb-28`}
        >
          <div>
            <h2 id="judul-tanya" className={JUDUL}>
              {kata("Masih ada yang bikin penasaran?", "Still wondering?")}
            </h2>
            <Link href="/bantuan" className={`mt-4 ${TAUTAN} ${FOKUS}`}>
              <LifeBuoy aria-hidden="true" size={18} />
              {kata("Lihat semua bantuan", "See the help page")}
            </Link>
          </div>
          <div className="border-t-2 border-tinta">
            {tanya.map((t) => (
              <Tanya key={t.id} t={t} />
            ))}
          </div>
        </section>

        <Testimoni />

        <section className="bg-ceri text-white">
          <div
            className={`${WADAH} flex flex-wrap items-center justify-between gap-x-12 gap-y-8 py-14 lg:py-18`}
          >
            <div>
              <h2 className={`${JUDUL} max-w-[18ch]`}>
                {kata(
                  "Masih ragu? Ngobrol dulu saja.",
                  "Not sure yet? Just say hi.",
                )}
              </h2>
              <p className="mt-4 max-w-[44ch] text-lg text-white/90">
                <Ringkas
                  hp={kata("Tidak harus jadi pesan.", "No need to order.")}
                >
                  {kata(
                    "Tanya soal tema, harga, atau tanggalnya. Tidak harus jadi pesan.",
                    "Ask about themes, prices, or your date. No need to order.",
                  )}
                </Ringkas>
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setChatTerbuka(true)}
                className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}
              >
                {kata("Mulai chat", "Start a chat")}
              </button>
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${TOMBOL_GARIS} ${FOKUS_TERANG}`}
                >
                  {kata("Buka WhatsApp", "Open WhatsApp")}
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

      <ChatAdmin terbuka={chatTerbuka} onGanti={setChatTerbuka} />
      <AnimatePresence>
        {tutor && (
          <Tutor
            lanjutan={tutor.ke >= 0 ? tutor : null}
            onPeraga={setPeraga}
            onTema={gantiTema}
            onSelesai={selesaiTutor}
            onChat={() => {
              selesaiTutor();
              setChatTerbuka(true);
            }}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
