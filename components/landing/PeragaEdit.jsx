"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { useKatalog } from "@/components/Katalog";
import { TANGGAL_CONTOH } from "@/lib/tanggal";
import Sampul from "./Sampul";

const PASANGAN = [
  ["Naya", "Raka"],
  ["Sinta", "Bagas"],
  ["Putri", "Dimas"],
];
const HURUF = 130;
const TAHAN = 2600;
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

const Kartu = memo(function Kartu({ tema, wanita, pria }) {
  return (
    <span className="mr-3.5 block w-27 shrink-0 overflow-hidden rounded-md shadow-[0_6px_14px_-6px_rgb(31_27_29/0.5)] sm:mr-4 sm:w-31">
      <Sampul
        tema={tema}
        wanita={wanita}
        pria={pria}
        tanggal={TANGGAL_CONTOH}
      />
    </span>
  );
});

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

// Peragaan mengetik nama. Sampul beragam tema berjalan di bawahnya dan namanya
// ikut berubah di semuanya. Hanya berjalan selama terlihat, dan diam kalau
// pengunjung mengurangi gerakan di perangkatnya.
export default function PeragaEdit() {
  const { tema } = useKatalog();
  const daftar = useMemo(() => beragam(tema), [tema]);
  const ref = useRef(null);
  const terlihat = useInView(ref, { amount: 0.5 });
  const diam = useReducedMotion();
  const [putaran, setPutaran] = useState(0);
  const [ketik, setKetik] = useState(99);
  const [a, b] = PASANGAN[putaran % PASANGAN.length];
  const panjang = a.length + b.length;
  const selesai = ketik >= panjang;

  useEffect(() => {
    if (!terlihat || diam) return;
    const jam = setTimeout(
      () => {
        if (!selesai) return setKetik(ketik + 1);
        setPutaran(putaran + 1);
        setKetik(1);
      },
      selesai ? TAHAN : HURUF,
    );
    return () => clearTimeout(jam);
  }, [terlihat, diam, ketik, selesai, putaran]);

  const wanita = a.slice(0, ketik);
  const pria = b.slice(0, Math.max(0, ketik - a.length));
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="overflow-hidden rounded-lg bg-white pt-5 pb-2 text-tinta sm:pt-6"
    >
      <div className="grid grid-cols-2 gap-3 px-5 sm:gap-4 sm:px-6">
        <Kotak label="Mempelai wanita" isi={wanita} aktif={ketik <= a.length} />
        <Kotak
          label="Mempelai pria"
          isi={pria}
          aktif={ketik > a.length && !selesai}
        />
      </div>
      {/* Daftarnya ditulis dua kali supaya jalannya tidak terputus */}
      <div className="mt-5 [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)]">
        <div
          className="flex w-max animate-jalan pb-4 will-change-transform hover:[animation-play-state:paused] motion-reduce:animate-none"
          style={{ animationPlayState: terlihat ? undefined : "paused" }}
        >
          {[...daftar, ...daftar].map((t, i) => (
            <Kartu key={i} tema={t} wanita={wanita || " "} pria={pria || " "} />
          ))}
        </div>
      </div>
    </div>
  );
}
