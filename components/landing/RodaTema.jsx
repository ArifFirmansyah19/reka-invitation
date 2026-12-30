"use client";

import { Eye } from "lucide-react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import HargaTema from "@/components/HargaTema";
import { useKata } from "@/lib/bahasa";
import Sampul, { BERGERAK } from "./Sampul";
import { FOKUS_TERANG, TAUTAN_TERANG } from "./gaya";

// Roda pemilih seperti roda zoom di kamera HP. Satu angka (pos) menggerakkan
// roda dan sampulnya bersamaan, misalnya 2,5 berarti di antara tema ke-2 dan
// ke-3. Angkanya boleh terus bertambah, jadi rodanya berputar tanpa ujung.
const JARI = 340; // jari-jari roda, dalam piksel
const LANGKAH = 62; // jarak antartema di tepi roda
const SUDUT = (LANGKAH / JARI) * (180 / Math.PI);
const JARAK_KARTU = 108; // jarak antarsampul, dalam persen lebarnya

const bulat = (n) => Math.round(n * 100) / 100;
const GARIS = Array.from({ length: 51 }, (_, i) => {
  const n = i - 25;
  const besar = n % 5 === 0;
  const a = (n / 5) * SUDUT * (Math.PI / 180);
  const titik = (r) => [bulat(Math.sin(a) * r), bulat(JARI - Math.cos(a) * r)];
  return {
    n,
    besar,
    dari: titik(JARI - 10),
    ke: titik(JARI - (besar ? 30 : 21)),
  };
});

const bergerak = (tema) => BERGERAK.has(tema.desain ?? tema.id);

// Versi bergerak dari sampul yang sedang di tengah. Dimuat setelah rodanya
// berhenti sebentar, lalu muncul halus di atas gambar diamnya, jadi memutar
// roda tetap ringan dan hemat kuota.
function Gerakan({ tema, pasangan }) {
  const [muat, setMuat] = useState(false);
  const [siap, setSiap] = useState(false);
  const saatSiap = useCallback(() => setSiap(true), []);
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    const tunda = setTimeout(() => setMuat(true), 450);
    return () => clearTimeout(tunda);
  }, []);
  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: siap ? 1 : 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
    >
      {muat && (
        <Sampul
          hidup
          langsung
          saatSiap={saatSiap}
          tema={tema}
          lubang={tema.gelap}
          {...pasangan}
        />
      )}
    </motion.div>
  );
}

function Kartu({ k, pos, tema, pasangan, gerak, tengah, onTekan }) {
  const x = useTransform(pos, (p) => `${(k - p) * JARAK_KARTU}%`);
  const y = useTransform(pos, (p) => `${Math.min((k - p) ** 2, 6) * 2.4}%`);
  const rotate = useTransform(pos, (p) => (k - p) * 4);
  return (
    <motion.div
      className={`absolute inset-0 will-change-transform ${tengah ? "cursor-pointer" : ""}`}
      style={{ x, y, rotate }}
      onTap={onTekan}
    >
      <Sampul tema={tema} lubang={tema.gelap} {...pasangan} />
      <AnimatePresence>
        {gerak && <Gerakan key="gerak" tema={tema} pasangan={pasangan} />}
      </AnimatePresence>
    </motion.div>
  );
}

// onGanti(tema) dipanggil tiap tema yang lewat di tengah, onPilih(tema) setelah
// pengunjung berhenti di satu tema. jalan: berganti sendiri tiap jeda.
// Sampul yang bergerak tinggal lebih lama (jedaGerak) supaya sempat terlihat.
export default function RodaTema({
  daftar,
  awal,
  pasangan,
  jalan,
  jeda,
  jedaGerak,
  onGanti,
  onPilih,
  onSentuh,
}) {
  const mulai = Math.max(
    0,
    daftar.findIndex((t) => t.id === awal),
  );
  const pos = useMotionValue(mulai);
  const [kini, setKini] = useState(mulai);
  const kartuRef = useRef(null);
  const rodaRef = useRef(null);
  const gerakan = useRef(null);
  // Diputar pengunjung sendiri, bukan berganti otomatis
  const manual = useRef(false);
  // Jari sempat menggeser, jadi angkatnya bukan ketukan
  const bergeser = useRef(false);
  const diam = useReducedMotion();
  const router = useRouter();
  const kata = useKata();
  const putaran = useTransform(pos, (p) => -(p - Math.round(p)) * SUDUT);
  const ambil = (k) =>
    daftar[((k % daftar.length) + daftar.length) % daftar.length];
  const tema = ambil(kini);

  useMotionValueEvent(pos, "change", (p) => {
    const n = Math.round(p);
    if (n === kini) return;
    setKini(n);
    onGanti(ambil(n));
    // Getaran halus tiap satu tema lewat, untuk HP yang mendukung
    if (manual.current) navigator.vibrate?.(8);
  });

  const selesai = () => {
    if (manual.current) onPilih(ambil(Math.round(pos.get())));
    manual.current = false;
  };
  const jalankan = (tujuan, cara) => {
    gerakan.current?.stop();
    if (diam) {
      pos.set(Math.round(tujuan));
      return selesai();
    }
    gerakan.current = animate(pos, tujuan, { ...cara, onComplete: selesai });
  };
  const pindah = (geser) => {
    if (!geser) return;
    onSentuh();
    manual.current = true;
    jalankan(Math.round(pos.get()) + geser, {
      type: "spring",
      stiffness: 170,
      damping: 26,
    });
  };

  // satuan: berapa piksel geseran jari untuk satu tema
  const geseran = (satuan, kepekaan) => ({
    onPointerDown: () => {
      bergeser.current = false;
      // Roda yang masih berputar berhenti begitu disentuh
      if (manual.current) gerakan.current?.stop();
    },
    onPanStart: () => {
      gerakan.current?.stop();
      manual.current = true;
      bergeser.current = true;
      onSentuh();
    },
    onPan: (_, { delta }) => pos.set(pos.get() - delta.x / satuan()),
    onPanEnd: (_, { velocity }) => {
      const laju = -velocity.x / satuan();
      // Putaran pelan berhenti di tema terdekat, lemparan cepat meluncur jauh
      const tenaga = Math.min(0.3, 0.05 + Math.abs(laju) * kepekaan);
      jalankan(pos.get() + laju * tenaga, {
        type: "inertia",
        velocity: laju,
        power: tenaga,
        timeConstant: 240,
        modifyTarget: Math.round,
      });
    },
  });
  // Roda ditahan dengan jari lalu dilepas tanpa digeser: rapikan ke tengah
  const lepas = () => {
    if (!bergeser.current && manual.current)
      jalankan(Math.round(pos.get()), { duration: 0.3 });
  };

  const lama = bergerak(tema) ? jedaGerak : jeda;
  useEffect(() => {
    if (!jalan) return;
    const jam = setInterval(() => {
      if (document.hidden || manual.current) return;
      gerakan.current?.stop();
      gerakan.current = animate(pos, Math.round(pos.get()) + 1, {
        duration: 1.2,
        ease: [0.45, 0, 0.15, 1],
      });
    }, lama);
    return () => clearInterval(jam);
  }, [jalan, lama, kini, pos]);

  useEffect(() => () => gerakan.current?.stop(), []);

  return (
    <div className="w-full select-none">
      <motion.div
        aria-hidden="true"
        {...geseran(
          () => (kartuRef.current.offsetWidth * JARAK_KARTU) / 100,
          0.08,
        )}
        onPointerUp={lepas}
        className="-mx-5 cursor-grab touch-pan-y overflow-hidden pb-7 active:cursor-grabbing md:-mx-10 lg:mx-0 lg:[mask-image:linear-gradient(90deg,transparent,#000_16%,#000_84%,transparent)]"
      >
        <div
          ref={kartuRef}
          className="relative mx-auto aspect-9/16 w-[min(66vw,320px)] lg:w-[clamp(230px,calc((100dvh-330px)*9/16),330px)] [&_img]:pointer-events-none"
        >
          {[-2, -1, 0, 1, 2].map((s) => (
            <Kartu
              key={kini + s}
              k={kini + s}
              pos={pos}
              tema={ambil(kini + s)}
              pasangan={pasangan}
              tengah={s === 0}
              gerak={s === 0 && !diam && bergerak(tema)}
              onTekan={() => {
                if (bergeser.current) return;
                if (s) pindah(s);
                else router.push(`/demo/${ambil(kini).id}`);
              }}
            />
          ))}
        </div>
      </motion.div>

      <motion.div
        ref={rodaRef}
        role="slider"
        tabIndex={0}
        aria-label="Pilih contoh tema"
        aria-valuemin={1}
        aria-valuemax={daftar.length}
        aria-valuenow={daftar.indexOf(tema) + 1}
        aria-valuetext={tema.nama}
        {...geseran(() => LANGKAH, 0.01)}
        onPointerUp={lepas}
        onTap={(e) => {
          if (bergeser.current) return;
          const kotak = rodaRef.current.getBoundingClientRect();
          pindah(
            Math.round((e.clientX - kotak.left - kotak.width / 2) / LANGKAH),
          );
        }}
        onKeyDown={(e) => {
          const geser = {
            ArrowRight: 1,
            ArrowUp: 1,
            ArrowLeft: -1,
            ArrowDown: -1,
          }[e.key];
          if (!geser) return;
          e.preventDefault();
          pindah(geser);
        }}
        className={`relative mx-auto h-35 w-full max-w-105 cursor-grab touch-pan-y active:cursor-grabbing ${FOKUS_TERANG}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(90deg,transparent_2%,#000_24%,#000_76%,transparent_98%)]"
        >
          <div className="absolute top-0 left-1/2 size-170 -translate-x-1/2 rounded-full bg-linear-to-b from-white/16 to-transparent to-22%" />
          <motion.svg
            width="680"
            height="140"
            viewBox="-340 0 680 140"
            stroke="currentColor"
            strokeLinecap="round"
            className="absolute top-0 left-1/2 -ml-85 max-w-none"
            style={{ rotate: putaran, transformOrigin: `340px ${JARI}px` }}
          >
            {GARIS.map(({ n, besar, dari, ke }) => (
              <line
                key={n}
                x1={dari[0]}
                y1={dari[1]}
                x2={ke[0]}
                y2={ke[1]}
                strokeWidth={besar ? 2.5 : 1.5}
                opacity={besar ? 0.95 : 0.5}
              />
            ))}
          </motion.svg>
        </div>
        {/* Penunjuk tema yang sedang dipilih */}
        <span
          aria-hidden="true"
          className="absolute top-0.5 left-1/2 h-8 w-1 -translate-x-1/2 rounded-full bg-kuning"
        />
        <div className="absolute inset-x-0 top-12 flex flex-col items-center px-10">
          <p className="text-center text-xl leading-tight font-bold">
            {tema.nama}
          </p>
          <HargaTema
            tarif={tema.tarif}
            segera={!tema.siap}
            redup="text-white/80"
            className="mt-1.5"
          />
        </div>
      </motion.div>
      <Link
        href={`/demo/${tema.id}`}
        aria-label={`${kata("Lihat undangan", "View invitation")} ${tema.nama}`}
        className={`mx-auto mt-1 mb-2 flex! w-fit ${TAUTAN_TERANG} ${FOKUS_TERANG}`}
      >
        <Eye aria-hidden="true" size={18} />
        {tema.siap
          ? kata("Lihat undangan", "View invitation")
          : kata("Lihat sampul", "View cover")}
      </Link>
    </div>
  );
}
