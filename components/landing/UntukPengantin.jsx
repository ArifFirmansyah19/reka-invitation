"use client";

import { MessageCircleHeart, Send, UserCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import Ringkas from "./Ringkas";
import { JUDUL, WADAH } from "./gaya";

// Contoh saja. Angka dan namanya tidak diambil dari pelanggan sungguhan.
const TAMU = [
  {
    nama: "Tante Mira",
    hadir: true,
    pesan: "Selamat ya, semoga rukun selalu.",
  },
  { nama: "Dimas", hadir: true, pesan: "Akhirnya! Sampai ketemu di sana." },
  { nama: "Bu Ratih", hadir: false, pesan: "Maaf belum bisa, doa dari jauh." },
  { nama: "Om Hendra", hadir: true, pesan: "Kami sekeluarga pasti datang." },
  { nama: "Lala", hadir: true, pesan: "Aku siapkan tisu dari sekarang." },
];
const JEDA = 2200;
const TAMPIL = 3;

const DAPAT = [
  {
    Ikon: Send,
    judul: "Kirim lewat WhatsApp",
    hp: "Nama tiap tamu terisi sendiri.",
    ket: "Unggah daftar tamu dari Excel, nama mereka terisi sendiri di pesan dan undangannya.",
  },
  {
    Ikon: UserCheck,
    judul: "Lihat siapa yang hadir",
    hp: "Jumlahnya langsung terhitung.",
    ket: "Jawaban tamu masuk ke akunmu, jumlahnya langsung terhitung untuk katering.",
  },
  {
    Ikon: MessageCircleHeart,
    judul: "Simpan semua doa",
    hp: "Ucapan terkumpul di satu tempat.",
    ket: "Ucapan mereka terkumpul di satu tempat, bisa dibaca lagi kapan saja.",
  },
];

const Angka = ({ nilai, nama }) => (
  <div>
    <p className="text-3xl leading-none font-extrabold tracking-[-0.04em] tabular-nums">
      {nilai}
    </p>
    <p className="mt-1.5 text-sm">{nama}</p>
  </div>
);

// Jawaban tamu masuk satu per satu, dan angkanya ikut bertambah
function Peraga() {
  const ref = useRef(null);
  const terlihat = useInView(ref, { amount: 0.4 });
  const diam = useReducedMotion();
  const [n, setN] = useState(TAMPIL);
  useEffect(() => {
    if (!terlihat || diam) return;
    const jam = setInterval(() => setN((x) => x + 1), JEDA);
    return () => clearInterval(jam);
  }, [terlihat, diam]);
  // Setelah beberapa putaran hitungannya diulang, supaya tidak naik terus
  const urut = n % 40;
  const masuk = Array.from({ length: urut }, (_, i) => TAMU[i % TAMU.length]);
  const hadir = 118 + masuk.filter((t) => t.hadir).length;
  const tampil = Array.from({ length: TAMPIL }, (_, i) => n - 1 - i);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="mx-auto w-full max-w-110 rounded-2xl bg-white p-5 text-tinta shadow-[0_24px_48px_-20px_rgb(0_45_79/0.45)] sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-lg font-bold">Naya &amp; Raka</p>
        <p className="rounded bg-kabut px-2 py-0.5 text-sm text-redup">
          Contoh tampilan
        </p>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-4 rounded-xl bg-biru-muda p-4 text-biru-gelap">
        <Angka nilai={hadir} nama="akan hadir" />
        <Angka nilai={9 + urut - (hadir - 118)} nama="belum bisa" />
        <Angka nilai={240 + urut} nama="kali dibuka" />
      </div>
      <div className="relative mt-4 h-57 overflow-hidden">
        <AnimatePresence initial={false}>
          {tampil.map((k, i) => {
            const t = TAMU[((k % TAMU.length) + TAMU.length) % TAMU.length];
            return (
              <motion.div
                key={k}
                initial={{ opacity: 0, y: -28 }}
                animate={{ opacity: 1, y: i * 76 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                className="absolute inset-x-0 top-0 flex h-17 items-center gap-3 rounded-xl border border-garis px-3.5"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ceri-lembut font-bold text-ceri-gelap">
                  {t.nama.split(" ").at(-1)[0]}
                </span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block font-bold">{t.nama}</span>
                  <span className="block truncate text-sm text-redup">
                    {t.pesan}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded px-2 py-0.5 text-sm font-bold ${t.hadir ? "bg-hijau-muda text-hijau-tua" : "bg-kabut text-redup"}`}
                >
                  {t.hadir ? "Hadir" : "Belum bisa"}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Yang didapat pengantin setelah undangannya disebar
export default function UntukPengantin() {
  return (
    <section aria-labelledby="judul-pengantin" className="bg-biru-lembut">
      <div
        className={`${WADAH} grid items-center gap-x-20 gap-y-10 py-18 lg:grid-cols-[1.1fr_1fr] lg:py-28`}
      >
        <div>
          <h2 id="judul-pengantin" className={JUDUL}>
            Siapa saja yang bakal datang?
          </h2>
          <ul className="mt-10 grid gap-6">
            {DAPAT.map(({ Ikon, judul, hp, ket }) => (
              <li key={judul} className="flex gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-biru-gelap text-white">
                  <Ikon aria-hidden="true" size={22} />
                </span>
                <div>
                  <h3 className="text-xl leading-snug font-bold tracking-[-0.02em]">
                    {judul}
                  </h3>
                  <p className="mt-1 max-w-[46ch]">
                    <Ringkas hp={hp}>{ket}</Ringkas>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Peraga />
      </div>
    </section>
  );
}
