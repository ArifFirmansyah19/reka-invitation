"use client";

import { CalendarDays, ImagePlus, MousePointer2 } from "lucide-react";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useKatalog } from "@/components/Katalog";
import { useKata } from "@/lib/bahasa";
import { uraiTanggal } from "@/lib/tanggal";
import Sampul from "./Sampul";

const foto = (nama, posisi) => [{ url: `/foto/${nama}.webp`, posisi }];
const PASANGAN = [
  ["Naya", "Raka", "2027-02-20", foto("kendari", "52% 42%")],
  ["Sinta", "Bagas", "2027-03-14", foto("santai", "50% 12%")],
  ["Putri", "Dimas", "2027-04-09", foto("bunga", "45% 6%")],
];
const HURUF = 130;
const TAHAN = 2800;
// Setelah namanya selesai: menunjuk tanggal, memilihnya, menunjuk foto, lalu
// memilihnya. Angkanya jeda sebelum langkah itu.
const LANGKAH = [500, 750, 800, 750];
const [TUNJUK_TANGGAL, PILIH_TANGGAL, TUNJUK_FOTO, PILIH_FOTO] = [1, 2, 3, 4];
const BANYAK = 9;

// Diselang-seling per suasana, supaya yang bersebelahan tidak mirip
function beragam(tema) {
  const siap = tema.filter((t) => t.siap);
  const kelompok = [...new Set(siap.map((t) => t.kategori))].map((k) =>
    siap.filter((t) => t.kategori === k),
  );
  return Array.from({ length: siap.length }, (_, i) =>
    kelompok.map((k) => k[i]).filter(Boolean),
  )
    .flat()
    .slice(0, BANYAK);
}

const Kartu = memo(function Kartu({ tema, wanita, pria, tanggal, gambar }) {
  return (
    <span className="relative mr-3.5 block w-27 shrink-0 overflow-hidden rounded-md shadow-[0_6px_14px_-6px_rgb(31_27_29/0.5)] sm:mr-4 sm:w-31">
      <Sampul
        tema={tema}
        wanita={wanita}
        pria={pria}
        tanggal={tanggal}
        foto={gambar}
      />
      {/* Kilat tipis tiap fotonya berganti */}
      <motion.span
        key={gambar[0].url}
        initial={{ opacity: 0.85 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="absolute inset-0 bg-white"
      />
    </span>
  );
});

// Kursor yang berpindah dari tanggal ke foto
const Kursor = () => (
  <motion.span
    layoutId="kursor-peraga"
    transition={{ type: "spring", stiffness: 170, damping: 22 }}
    className="absolute -right-2.5 -bottom-3 z-10 drop-shadow-[0_2px_3px_rgb(31_27_29/0.4)]"
  >
    <MousePointer2 size={25} className="fill-tinta text-white" />
  </motion.span>
);

const HARI = {
  id: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};
const SEHARI = 86400000;

// Senin sampai Minggu di pekan yang memuat tanggal itu
function sepekan(iso) {
  const { utc } = uraiTanggal(iso);
  const urutan = (new Date(utc).getUTCDay() + 6) % 7;
  return {
    urutan,
    angka: HARI.id.map((_, i) =>
      new Date(utc + (i - urutan) * SEHARI).getUTCDate(),
    ),
  };
}

const tulisTanggal = (iso, en) =>
  en
    ? new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(uraiTanggal(iso).utc)
    : uraiTanggal(iso).panjang;

function Tanggal({ iso, pekan, en, label, aktif, menunjuk, terpilih }) {
  const { urutan, angka } = sepekan(pekan);
  return (
    <div>
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      <div
        className={`rounded border-[1.5px] ${aktif ? "border-ceri" : "border-tepi"}`}
      >
        <span className="flex h-11 items-center gap-2.5 overflow-hidden px-3 font-medium">
          <CalendarDays size={18} className="shrink-0 text-redup" />
          <motion.span
            key={iso}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.35 }}
          >
            {tulisTanggal(iso, en)}
          </motion.span>
        </span>
        <div className="grid grid-cols-7 border-t border-garis px-1.5 py-1.5 text-center">
          {angka.map((n, i) => {
            const nyala = terpilih && i === urutan;
            return (
              <span
                key={i}
                className="relative flex flex-col items-center gap-0.5"
              >
                <span className="text-xs text-redup">
                  {HARI[en ? "en" : "id"][i]}
                </span>
                <span
                  className={`relative grid size-8 place-items-center text-sm font-bold tabular-nums ${nyala ? "text-white" : ""}`}
                >
                  {nyala && (
                    <motion.span
                      initial={{ scale: 0.3 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 18,
                      }}
                      className="absolute inset-0 rounded-full bg-ceri"
                    />
                  )}
                  <span className="relative">{n}</span>
                  {menunjuk && i === urutan && <Kursor />}
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PilihFoto({ dipilih, tujuan, label, menunjuk }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-semibold">{label}</span>
      <span className="ml-auto flex items-center gap-2.5">
        <span className="grid size-12 place-items-center rounded-lg border-[1.5px] border-dashed border-tepi text-redup">
          <ImagePlus size={20} />
        </span>
        {PASANGAN.map(([nama, , , [f]], i) => (
          <span key={nama} className="relative">
            <span
              className={`block size-12 rounded-lg bg-cover ring-ceri ring-offset-2 transition-[box-shadow,scale] duration-300 ${i === dipilih ? "scale-105 ring-2" : ""}`}
              style={{
                backgroundImage: `url("${f.url}")`,
                backgroundPosition: f.posisi,
              }}
            />
            {menunjuk && i === tujuan && <Kursor />}
          </span>
        ))}
      </span>
    </div>
  );
}

const Kotak = ({ label, isi, aktif }) => (
  <span className="block">
    <span className="mb-1 block text-sm font-semibold">{label}</span>
    <span
      className={`flex h-11 items-center rounded border-[1.5px] bg-white px-3 font-medium ${aktif ? "border-ceri" : "border-tepi"}`}
    >
      {isi}
      {aktif && (
        <span className="ml-px h-5 w-0.5 bg-ceri motion-safe:animate-pulse" />
      )}
    </span>
  </span>
);

// Peragaan mengisi undangan: mengetik nama, memilih tanggal, lalu mengganti
// foto. Sampul beragam tema berjalan di bawahnya dan semuanya ikut berubah. Hanya berjalan selama terlihat, dan diam kalau
// pengunjung mengurangi gerakan di perangkatnya.
export default function PeragaEdit() {
  const kata = useKata();
  const { tema } = useKatalog();
  const daftar = useMemo(() => beragam(tema), [tema]);
  const ref = useRef(null);
  const terlihat = useInView(ref, { amount: 0.5 });
  const diam = useReducedMotion();
  const [putaran, setPutaran] = useState(0);
  const [ketik, setKetik] = useState(99);
  const ke = putaran % PASANGAN.length;
  const [a, b, tanggalBaru, fotoBaru] = PASANGAN[ke];
  const sebelum = (ke + PASANGAN.length - 1) % PASANGAN.length;
  const panjang = a.length + b.length;
  const langkah = ketik - panjang;
  const selesai = langkah >= LANGKAH.length;

  useEffect(() => {
    if (!terlihat || diam) return;
    const jam = setTimeout(
      () => {
        if (!selesai) return setKetik(ketik + 1);
        setPutaran(putaran + 1);
        setKetik(1);
      },
      selesai ? TAHAN : langkah < 0 ? HURUF : LANGKAH[langkah],
    );
    return () => clearTimeout(jam);
  }, [terlihat, diam, ketik, langkah, selesai, putaran]);

  const wanita = a.slice(0, ketik);
  const pria = b.slice(0, Math.max(0, ketik - a.length));
  // Tanggal dan foto pasangan sebelumnya bertahan sampai diganti
  const tanggal = langkah >= PILIH_TANGGAL ? tanggalBaru : PASANGAN[sebelum][2];
  const gambar = langkah >= PILIH_FOTO ? fotoBaru : PASANGAN[sebelum][3];
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="overflow-hidden rounded-lg bg-white pt-5 pb-2 text-tinta sm:pt-6"
    >
      <div className="grid grid-cols-2 gap-3 px-5 sm:gap-4 sm:px-6">
        <Kotak
          label={kata("Panggilan wanita", "Bride")}
          isi={wanita}
          aktif={ketik <= a.length}
        />
        <Kotak
          label={kata("Panggilan pria", "Groom")}
          isi={pria}
          aktif={ketik > a.length && langkah < TUNJUK_TANGGAL}
        />
      </div>
      <div className="mt-3.5 grid gap-3.5 px-5 sm:px-6">
        <Tanggal
          iso={tanggal}
          pekan={langkah >= TUNJUK_TANGGAL ? tanggalBaru : PASANGAN[sebelum][2]}
          en={kata.en}
          label={kata("Hari dan tanggal", "Day and date")}
          aktif={langkah === TUNJUK_TANGGAL || langkah === PILIH_TANGGAL}
          menunjuk={langkah === TUNJUK_TANGGAL || langkah === PILIH_TANGGAL}
          terpilih={langkah !== TUNJUK_TANGGAL}
        />
        <PilihFoto
          dipilih={langkah >= PILIH_FOTO ? ke : sebelum}
          tujuan={ke}
          label={kata("Foto", "Photo")}
          menunjuk={langkah === TUNJUK_FOTO || langkah === PILIH_FOTO}
        />
      </div>
      {/* Daftarnya ditulis dua kali supaya jalannya tidak terputus */}
      <div className="mt-5 [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)]">
        <div
          className="flex w-max animate-jalan pb-4 will-change-transform hover:[animation-play-state:paused] motion-reduce:animate-none"
          style={{ animationPlayState: terlihat ? undefined : "paused" }}
        >
          {[...daftar, ...daftar].map((t, i) => (
            <Kartu
              key={i}
              tema={t}
              wanita={wanita || " "}
              pria={pria || " "}
              tanggal={tanggal}
              gambar={gambar}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
