"use client";

import { MessageCircleHeart, Send, UserCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useKata } from "@/lib/bahasa";
import Ringkas from "./Ringkas";
import { JUDUL, WADAH } from "./gaya";

// Contoh saja. Angka dan namanya tidak diambil dari pelanggan sungguhan.
const tamuContoh = (kata) => [
  {
    nama: "Tante Mira",
    hadir: true,
    pesan: kata("Selamat ya, semoga rukun selalu.", "Wishing you both joy."),
  },
  {
    nama: "Dimas",
    hadir: true,
    pesan: kata("Akhirnya! Sampai ketemu di sana.", "Finally! See you there."),
  },
  {
    nama: "Bu Ratih",
    hadir: false,
    pesan: kata("Maaf belum bisa, doa dari jauh.", "Sorry, sending love."),
  },
  {
    nama: "Om Hendra",
    hadir: true,
    pesan: kata("Kami sekeluarga pasti datang.", "The whole family is coming."),
  },
  {
    nama: "Lala",
    hadir: true,
    pesan: kata("Aku siapkan tisu dari sekarang.", "Bringing tissues already."),
  },
];
const JEDA = 2200;
const TAMPIL = 3;

const dapat = (kata) => [
  {
    Ikon: Send,
    judul: kata("Kirim lewat WhatsApp", "Send it on WhatsApp"),
    hp: kata("Nama tiap tamu terisi sendiri.", "Each guest sees their name."),
    ket: kata(
      "Unggah daftar tamu dari Excel, nama mereka terisi sendiri di pesan dan undangannya.",
      "Upload your guest list from Excel. Names fill in by themselves in the message and the invitation.",
    ),
  },
  {
    Ikon: UserCheck,
    judul: kata("Lihat siapa yang hadir", "See who is coming"),
    hp: kata("Jumlahnya langsung terhitung.", "Counted for you."),
    ket: kata(
      "Jawaban tamu masuk ke akunmu, jumlahnya langsung terhitung untuk katering.",
      "Replies land in your account, already counted for your caterer.",
    ),
  },
  {
    Ikon: MessageCircleHeart,
    judul: kata("Simpan semua doa", "Keep every wish"),
    hp: kata("Ucapan terkumpul di satu tempat.", "All in one place."),
    ket: kata(
      "Ucapan mereka terkumpul di satu tempat, bisa dibaca lagi kapan saja.",
      "Their messages stay in one place, to read again anytime.",
    ),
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
  const kata = useKata();
  const TAMU = tamuContoh(kata);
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
          {kata("Contoh tampilan", "Sample")}
        </p>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-4 rounded-xl bg-biru-muda p-4 text-biru-gelap">
        <Angka nilai={hadir} nama={kata("akan hadir", "coming")} />
        <Angka
          nilai={9 + urut - (hadir - 118)}
          nama={kata("belum bisa", "not coming")}
        />
        <Angka nilai={240 + urut} nama={kata("kali dibuka", "opens")} />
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
                  {t.hadir
                    ? kata("Hadir", "Coming")
                    : kata("Belum bisa", "Can't")}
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
  const kata = useKata();
  return (
    <section aria-labelledby="judul-pengantin" className="bg-biru-lembut">
      <div
        className={`${WADAH} grid items-center gap-x-20 gap-y-10 py-18 lg:grid-cols-[1.1fr_1fr] lg:py-28`}
      >
        <div>
          <h2 id="judul-pengantin" className={JUDUL}>
            {kata("Siapa saja yang bakal datang?", "So, who is coming?")}
          </h2>
          <ul className="mt-10 grid gap-6">
            {dapat(kata).map(({ Ikon, judul, hp, ket }) => (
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
