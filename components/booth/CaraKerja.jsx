"use client";

import { Check, Folder, Link2 } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { useState } from "react";
import { Jendela } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { Lambang } from "@/components/landing/Logo";
import { FOKUS } from "@/components/landing/gaya";
import { FOTO_TAMU } from "@/lib/tema";
import MiniStrip from "./MiniStrip";

const PEGAS = { type: "spring", stiffness: 170, damping: 19 };

const FolderDrive = ({ children }) => (
  <div className="relative grid h-26 w-34 place-items-center rounded-xl rounded-tl-none bg-[#F0B63A] text-tinta before:absolute before:-top-3.5 before:left-0 before:h-4 before:w-15 before:rounded-t-lg before:bg-[#F0B63A]">
    {children}
  </div>
);

const Hp = ({ children }) => (
  <div className="relative h-52 w-28 overflow-hidden rounded-[20px] border-[5px] border-tinta bg-white">
    {children}
  </div>
);

function Pilih({ bingkai }) {
  const tiga = [bingkai[1] ?? bingkai[0], bingkai[0], bingkai[2] ?? bingkai[0]];
  return tiga.map((b, i) => (
    <motion.div
      key={i}
      className={`w-23 ${i === 1 ? "z-10" : ""}`}
      initial={{ y: 60, rotate: 0, opacity: 0 }}
      animate={{
        y: i === 1 ? -6 : 14,
        x: (1 - i) * 14,
        rotate: (i - 1) * 9,
        scale: i === 1 ? 1.12 : 0.94,
        opacity: 1,
      }}
      transition={{ ...PEGAS, delay: i * 0.12 }}
    >
      <MiniStrip bingkai={b} />
    </motion.div>
  ));
}

const Sambung = () => (
  <div className="flex items-center">
    <motion.div
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={PEGAS}
    >
      <Lambang className="size-20" />
    </motion.div>
    <motion.div
      className="h-1.5 w-20 origin-left bg-tinta"
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ delay: 0.45, duration: 0.5 }}
    />
    <motion.div
      initial={{ x: 40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={PEGAS}
    >
      <FolderDrive>
        <motion.span
          className="grid size-13 place-items-center rounded-full bg-[#1F7A43] text-white"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ ...PEGAS, delay: 1 }}
        >
          <Check aria-hidden="true" size={28} strokeWidth={3.5} />
        </motion.span>
      </FolderDrive>
    </motion.div>
  </div>
);

const Bagikan = () =>
  ["Om Hani", "Mbak Sari", "Aris"].map((nama, i) => (
    <motion.div
      key={nama}
      className="-mx-1"
      initial={{ y: 70, opacity: 0 }}
      animate={{ y: i === 1 ? 0 : 16, opacity: 1 }}
      transition={{ ...PEGAS, delay: i * 0.14 }}
    >
      <Hp>
        <motion.div
          className="mx-2 mt-14 rounded-lg rounded-tl-none bg-[#D9F0CF] p-2 text-left text-xs"
          initial={{ scale: 0, originX: 0, originY: 0 }}
          animate={{ scale: 1 }}
          transition={{ ...PEGAS, delay: 0.6 + i * 0.2 }}
        >
          <strong className="block">{nama}</strong>
          <span className="mt-1 flex items-center gap-1 font-semibold text-ceri">
            <Link2 aria-hidden="true" size={12} className="shrink-0" />
            RekaBooth
          </span>
        </motion.div>
      </Hp>
    </motion.div>
  ));

const Jepret = ({ bingkai }) => (
  <div className="flex items-center gap-7">
    <Hp>
      <div className="h-full" style={{ background: FOTO_TAMU[0].gambar }} />
      <p className="absolute inset-x-2 top-3 rounded bg-white px-2 py-1 text-xs font-bold">
        Om Hani
      </p>
      <motion.div
        className="absolute inset-0 bg-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1, 0, 1, 0, 1, 0] }}
        transition={{
          duration: 1.7,
          times: [0, 0.3, 0.34, 0.5, 0.54, 0.72, 0.76, 1],
        }}
      />
    </Hp>
    <div className="h-56 w-22 overflow-hidden">
      <motion.div
        initial={{ y: "-105%" }}
        animate={{ y: 0 }}
        transition={{ delay: 1.6, duration: 1, ease: [0.3, 0.7, 0.2, 1] }}
      >
        <MiniStrip bingkai={bingkai[0]} />
      </motion.div>
    </div>
  </div>
);

const Masuk = ({ bingkai }) => (
  <div className="flex items-end gap-6">
    <div className="relative pt-24">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute top-0 left-10 w-11"
          initial={{ y: -40, opacity: 0, rotate: (i - 1) * 12 }}
          animate={{
            y: [-40, 0, 90],
            opacity: [0, 1, 1],
            rotate: [(i - 1) * 12, 0, 0],
          }}
          transition={{ delay: i * 0.45, duration: 0.8 }}
        >
          <MiniStrip bingkai={bingkai[i % bingkai.length]} jepretan={i} />
        </motion.div>
      ))}
      <div className="relative">
        <FolderDrive>
          <Folder aria-hidden="true" size={34} />
        </FolderDrive>
      </div>
    </div>
    <ul className="pb-1 text-left text-sm font-semibold">
      {["Om Hani.jpg", "Mbak Sari.jpg", "Aris dan Partner.jpg"].map(
        (nama, i) => (
          <motion.li
            key={nama}
            className="mt-1.5 rounded bg-white px-2.5 py-1.5"
            initial={{ x: -14, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.75 + i * 0.45 }}
          >
            {nama}
          </motion.li>
        ),
      )}
    </ul>
  </div>
);

const LANGKAH = [
  {
    judul: "Pilih bingkai fotonya",
    isi: "Nama kalian dan tanggal acara otomatis tercetak di bawah foto.",
    latar: "#FFC2CC",
    Gambar: Pilih,
  },
  {
    judul: "Sambungkan Google Drive kamu",
    isi: "Tekan Izinkan sekali saja. Reka membuat satu folder dengan nama acaramu, dan tidak bisa melihat isi Drive yang lain.",
    latar: "#BFE0FF",
    Gambar: Sambung,
  },
  {
    judul: "Bagikan ke tamu",
    isi: "Tombol RekaBooth muncul sendiri di undanganmu. Ada juga kode QR siap cetak untuk dipasang di hari H.",
    latar: "#D7E8D2",
    Gambar: Bagikan,
  },
  {
    judul: "Tamu isi nama, lalu jepret",
    isi: "Pakai HP masing-masing, tanpa memasang aplikasi dan tanpa login. Hasilnya bisa langsung mereka unduh.",
    latar: "#FFD98A",
    Gambar: Jepret,
  },
  {
    judul: "Semua foto terkumpul di Drive kamu",
    isi: "Tiap foto masuk ke folder acaramu dengan nama tamunya, walaupun kamu sedang sibuk di pelaminan.",
    latar: "#D9D4F7",
    Gambar: Masuk,
  },
];

export default function CaraKerja({
  bingkai,
  tombolAkhir = "Pilih template",
  onTutup,
}) {
  const [ke, setKe] = useState(0);
  const { judul, isi, latar, Gambar } = LANGKAH[ke];
  const akhir = ke === LANGKAH.length - 1;
  return (
    <Jendela judul="Cara kerja RekaBooth" onTutup={onTutup}>
      <MotionConfig reducedMotion="user">
        <div
          aria-hidden="true"
          key={ke}
          className="flex h-72 items-center justify-center overflow-hidden rounded-2xl transition-colors"
          style={{ background: latar }}
        >
          <Gambar bingkai={bingkai} />
        </div>
      </MotionConfig>
      <div aria-live="polite" className="mt-5 min-h-36">
        <h3 className="text-2xl leading-tight font-bold tracking-[-0.03em] text-balance">
          {ke + 1}. {judul}
        </h3>
        <p className="mt-2 max-w-[52ch] text-pretty text-redup">{isi}</p>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex">
          {LANGKAH.map((l, i) => (
            <button
              key={l.judul}
              type="button"
              aria-label={`Langkah ${i + 1}: ${l.judul}`}
              aria-current={i === ke ? "step" : undefined}
              onClick={() => setKe(i)}
              className={`grid h-11 w-6 cursor-pointer place-items-center ${FOKUS}`}
            >
              <span
                className={`h-2.5 rounded-full transition-all ${i === ke ? "w-5 bg-ceri" : "w-2.5 bg-tepi/50"}`}
              />
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {ke > 0 && (
            <button
              type="button"
              onClick={() => setKe(ke - 1)}
              className={`max-sm:hidden ${gayaTombol("garis")}`}
            >
              Kembali
            </button>
          )}
          <button
            type="button"
            onClick={() => (akhir ? onTutup() : setKe(ke + 1))}
            className={gayaTombol("utama")}
          >
            {akhir ? tombolAkhir : "Lanjut"}
          </button>
        </div>
      </div>
    </Jendela>
  );
}
