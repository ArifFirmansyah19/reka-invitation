"use client";

import { ArrowRight, MousePointerClick, Save, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Sampul from "@/components/landing/Sampul";
import { FOKUS, TAUTAN, TOMBOL_UTAMA } from "@/components/landing/gaya";
import { useKata } from "@/lib/bahasa";

const SUDAH = "reka-tur";
const HALUS = [0.2, 0.8, 0.2, 1];

// Penyimpanan browser bisa ditolak, turnya cukup muncul lagi
const pernah = () => {
  try {
    return localStorage.getItem(SUDAH) === "ya";
  } catch {
    return false;
  }
};
const tandai = () => {
  try {
    localStorage.setItem(SUDAH, "ya");
  } catch {}
};

// Lingkaran tergambar, centangnya menyusul, lalu kelopak kecil memancar
export function Berhasil() {
  const diam = useReducedMotion();
  const gambar = (delay, duration) => ({
    // Tidak terlihat sebelum mulai, karena ujung garisnya bulat
    initial: diam ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: {
      pathLength: { duration, delay, ease: HALUS },
      opacity: { duration: 0.01, delay },
    },
  });
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className="mx-auto size-34"
    >
      {!diam &&
        Array.from({ length: 10 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 36} 60 60)`}>
            <motion.path
              d="M60 26c3.500 4 3.500 8 0 11c-3.500-3-3.500-7 0-11z"
              className={i % 2 ? "fill-ceri" : "fill-kuning"}
              initial={{ y: 12, opacity: 0, scale: 0.3 }}
              animate={{ y: -24, opacity: [0, 1, 1, 0], scale: 1 }}
              transition={{ duration: 1.1, delay: 0.72, ease: "easeOut" }}
            />
          </g>
        ))}
      <motion.circle
        cx="60"
        cy="60"
        r="36"
        className="fill-hijau-muda"
        initial={{ scale: diam ? 1 : 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 17 }}
      />
      <motion.circle
        cx="60"
        cy="60"
        r="36"
        strokeWidth="5"
        strokeLinecap="round"
        className="-rotate-90 stroke-hijau [transform-origin:60px_60px]"
        {...gambar(0.1, 0.6)}
      />
      <motion.path
        d="M44 61.500l11.500 11.500L77 49.500"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-hijau"
        {...gambar(0.55, 0.38)}
      />
    </svg>
  );
}

const Tekan = () => (
  <motion.span
    aria-hidden="true"
    className="absolute -right-2 -bottom-4 z-10 text-tinta drop-shadow-[0_2px_0_white]"
    animate={{ scale: [1, 0.82, 1], y: [0, -4, 0] }}
    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
  >
    <MousePointerClick size={34} className="fill-white" />
  </motion.span>
);

const Tiruan = ({ children }) => (
  <span className="relative mt-3 flex min-h-11 items-center justify-center rounded-xl bg-ceri px-4 text-sm font-bold whitespace-nowrap text-white">
    {children}
    <Tekan />
  </span>
);

// Peraga tiap langkah memakai sampul sungguhan berisi data pengunjungnya
function Peraga({ langkah, contoh, isian, kata }) {
  if (langkah === 0)
    return (
      <div className="flex justify-center">
        {contoh.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 34, rotate: 0 }}
            animate={{ opacity: 1, y: i === 1 ? -6 : 6, rotate: (i - 1) * 7 }}
            transition={{ duration: 0.6, delay: 0.1 + i * 0.14, ease: HALUS }}
            className={`w-29 overflow-hidden rounded-lg shadow-[0_12px_24px_-10px_rgb(31_27_29/0.55)] ${i === 1 ? "z-10" : i ? "-ml-7" : "-mr-7"}`}
          >
            <Sampul tema={t} {...isian} />
          </motion.div>
        ))}
      </div>
    );
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: HALUS }}
      className="mx-auto w-31"
    >
      <span className="block overflow-hidden rounded-lg shadow-[0_12px_24px_-10px_rgb(31_27_29/0.55)]">
        <Sampul tema={contoh[langkah % contoh.length]} {...isian} />
      </span>
      <Tiruan>
        {langkah === 1
          ? kata("Lihat hasil", "See the result")
          : kata("Pesan tema ini", "Order this theme")}
      </Tiruan>
    </motion.div>
  );
}

const tur = (kata) => [
  [
    kata("Namamu sudah ada di semua tema", "Your names are on every theme"),
    kata(
      "Buka daftar tema. Semua sampulnya langsung memakai nama, tanggal, dan fotomu.",
      "Open the theme list. Every cover already uses your names, date, and photo.",
    ),
  ],
  [
    kata("Tekan Lihat hasil", "Tap See the result"),
    kata(
      "Undangannya terbuka penuh, persis seperti yang dilihat tamumu. Coba beberapa, lalu bandingkan.",
      "The full invitation opens, exactly as your guests see it. Try a few and compare.",
    ),
  ],
  [
    kata("Sudah cocok? Pesan tema itu", "Found the one? Order it"),
    kata(
      "Isianmu ikut terbawa, jadi tidak perlu mengetik ulang. Bayarnya nanti, saat siap disebar.",
      "Everything you typed comes along. Pay later, when you are ready to share.",
    ),
  ],
];

function Layar({ contoh, isian, singkat, onTutup, onJelajah }) {
  const kata = useKata();
  const ref = useRef(null);
  // -1: tanda berhasil. 0 dan seterusnya: turnya.
  const [langkah, setLangkah] = useState(-1);
  const daftar = tur(kata);
  const akhir = langkah === daftar.length - 1;

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  // Tanda berhasilnya cukup dilihat sebentar, lalu turnya mulai sendiri
  useEffect(() => {
    if (singkat || langkah !== -1) return;
    const t = setTimeout(() => setLangkah(0), 2600);
    return () => clearTimeout(t);
  }, [singkat, langkah]);

  const tutup = () => {
    tandai();
    onTutup();
  };
  const jelajah = () => {
    tandai();
    onJelajah();
  };
  return (
    <dialog
      ref={ref}
      aria-label={kata("Draf tersimpan", "Draft saved")}
      onCancel={(e) => {
        e.preventDefault();
        tutup();
      }}
      onClick={(e) => e.target === e.currentTarget && tutup()}
      className="m-auto w-[min(440px,calc(100vw-32px))] max-w-none overflow-hidden overscroll-contain rounded-3xl bg-white text-tinta backdrop:bg-tinta/60 max-sm:mb-0 max-sm:w-full max-sm:rounded-b-none max-sm:motion-safe:animate-naik"
    >
      <div className="relative flex min-h-124 flex-col px-6 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center">
        <button
          type="button"
          onClick={tutup}
          aria-label={kata("Tutup", "Close")}
          className={`absolute top-3 right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-full hover:bg-kabut ${FOKUS}`}
        >
          <X aria-hidden="true" size={22} />
        </button>
        <AnimatePresence mode="wait">
          <motion.div
            key={langkah}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.24 }}
            className="flex flex-1 flex-col justify-center"
            aria-live="polite"
          >
            {langkah < 0 ? (
              <>
                <Berhasil />
                <h2 className="mt-3 text-[28px] leading-tight font-bold tracking-[-0.03em] text-balance">
                  {kata("Datamu berhasil disimpan", "Your details are saved")}
                </h2>
                <p className="mx-auto mt-2.5 max-w-[32ch] text-pretty text-redup">
                  {kata(
                    "Hanya di perangkat ini, selama 7 hari. Tidak ada yang dikirim ke Reka.",
                    "Only on this device, for 7 days. Nothing is sent to Reka.",
                  )}
                </p>
              </>
            ) : (
              <>
                <div className="flex min-h-70 items-center justify-center pt-4">
                  <div className="w-full">
                    <Peraga
                      langkah={langkah}
                      contoh={contoh}
                      isian={isian}
                      kata={kata}
                    />
                  </div>
                </div>
                <h2 className="mt-6 text-2xl leading-tight font-bold tracking-[-0.03em] text-balance">
                  {daftar[langkah][0]}
                </h2>
                <p className="mx-auto mt-2 max-w-[36ch] text-pretty text-redup">
                  {daftar[langkah][1]}
                </p>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {langkah >= 0 && (
          <div aria-hidden="true" className="mt-5 flex justify-center gap-1.5">
            {daftar.map(([judul], i) => (
              <span
                key={judul}
                className={`h-2 rounded-full transition-all duration-300 ${i === langkah ? "w-7 bg-ceri" : "w-2 bg-garis"}`}
              />
            ))}
          </div>
        )}
        <div className="mt-6 flex items-center gap-3">
          {singkat && langkah < 0 ? (
            <button
              type="button"
              onClick={() => setLangkah(0)}
              className={`flex-1 ${TAUTAN} ${FOKUS}`}
            >
              {kata("Lihat caranya", "Show me how")}
            </button>
          ) : (
            <button
              type="button"
              onClick={tutup}
              className={`flex-1 ${TAUTAN} ${FOKUS}`}
            >
              {kata("Lewati", "Skip")}
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              akhir || (singkat && langkah < 0)
                ? jelajah()
                : setLangkah(langkah + 1)
            }
            className={`flex-2 px-4! ${TOMBOL_UTAMA} ${FOKUS}`}
          >
            {akhir || (singkat && langkah < 0)
              ? kata("Lihat semua tema", "See all themes")
              : kata("Lanjut", "Next")}
            <ArrowRight aria-hidden="true" size={19} />
          </button>
        </div>
      </div>
    </dialog>
  );
}

// Tombol menyimpan isian ke perangkat pengunjung, tanda berhasilnya, dan tur
// singkat cara memakainya di semua tema. Tur penuhnya hanya muncul sekali.
// simpan mengembalikan false kalau belum ada yang diisi.
export default function SimpanDraf({
  daftar,
  isian,
  simpan,
  onKosong,
  onJelajah,
  tutor,
  className = "",
}) {
  const kata = useKata();
  const [terbuka, setTerbuka] = useState(null);
  // Peringatannya hilang sendiri begitu isiannya berubah
  const [kosong, setKosong] = useState(null);
  const kini = `${isian.wanita}|${isian.pria}|${isian.tanggal}|${isian.foto?.length}`;
  const siap = daftar.filter((t) => t.siap !== false);
  // Tiga suasana yang berbeda, supaya perbedaannya langsung terasa
  const contoh = siap
    .filter((t, i) => siap.findIndex((x) => x.kategori === t.kategori) === i)
    .slice(0, 3);
  return (
    <>
      <button
        type="button"
        data-tutor={tutor}
        onClick={async () => {
          const ada = await simpan();
          setKosong(ada ? null : kini);
          if (ada) setTerbuka(pernah() ? "singkat" : "tur");
          else onKosong?.();
        }}
        className={`${TOMBOL_UTAMA} ${FOKUS} ${className}`}
      >
        <Save aria-hidden="true" size={19} />
        {kata("Simpan draf", "Save draft")}
      </button>
      {kosong === kini && (
        <p role="status" className="w-full font-semibold text-ceri">
          {kata(
            "Isi nama atau fotomu dulu, lalu simpan.",
            "Add your names or a photo first, then save.",
          )}
        </p>
      )}
      {terbuka && (
        <Layar
          contoh={contoh}
          isian={isian}
          singkat={terbuka === "singkat"}
          onTutup={() => setTerbuka(null)}
          onJelajah={() => {
            setTerbuka(null);
            onJelajah();
          }}
        />
      )}
    </>
  );
}
