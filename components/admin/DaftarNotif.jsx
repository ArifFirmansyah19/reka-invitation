"use client";

import {
  Banknote,
  BellRing,
  CheckCheck,
  DatabaseBackup,
  HardDrive,
  MailCheck,
  MessageCircle,
  MessageSquareQuote,
  ReceiptText,
  Trash2,
} from "lucide-react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { Kosong } from "./Bagian";
import { tandaiNotif } from "./aksi";
import { gayaTombol } from "./gaya";

const IKON = {
  pesanan: ReceiptText,
  bukti: Banknote,
  setujui: MailCheck,
  cadangan: DatabaseBackup,
  penyimpanan: HardDrive,
  coba: BellRing,
  chat: MessageCircle,
  testimoni: MessageSquareQuote,
};

// Digeser sejauh ini, lalu dilepas, berarti dihapus
const BATAS = 110;

// Satu notifikasi. Digeser ke kiri, tong sampah merah muncul di belakangnya,
// membesar begitu geserannya sudah cukup untuk menghapus.
function Baris({ n, onBaca, onHapus }) {
  const Ikon = IKON[n.jenis] ?? BellRing;
  const diam = useReducedMotion();
  const x = useMotionValue(0);
  const digeser = useRef(false);
  const besar = useTransform(
    x,
    [-BATAS - 30, -BATAS, -40, 0],
    [1.3, 1, 0.8, 0.5],
  );
  const pekat = useTransform(x, [-60, -8, 0], [1, 0.35, 0]);
  const putar = useTransform(x, [-BATAS - 30, -BATAS, 0], [-14, 0, 0]);
  const buang = async () => {
    await animate(x, -window.innerWidth, {
      duration: diam ? 0 : 0.22,
      ease: "easeIn",
    });
    onHapus();
  };
  return (
    <motion.li
      layout={!diam}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: diam ? 0 : 0.22 }}
      className="group relative overflow-hidden border-b border-garis last:border-0"
    >
      <motion.span
        aria-hidden="true"
        style={{ opacity: pekat }}
        className="absolute inset-0 flex items-center justify-end bg-ceri pr-7 text-white"
      >
        <motion.span
          style={{ scale: besar, rotate: putar }}
          className="flex flex-col items-center gap-0.5 text-xs font-bold"
        >
          <Trash2 size={26} />
          Hapus
        </motion.span>
      </motion.span>
      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.9, right: 0 }}
        style={{ x }}
        onDragStart={() => {
          digeser.current = true;
        }}
        onDragEnd={(_, i) => {
          setTimeout(() => {
            digeser.current = false;
          }, 60);
          if (i.offset.x < -BATAS || (i.velocity.x < -650 && i.offset.x < -40))
            buang();
        }}
        className="relative flex touch-pan-y items-center bg-white max-lg:px-4"
      >
        <Link
          href={n.tautan}
          draggable={false}
          onClick={(e) => {
            if (digeser.current) return e.preventDefault();
            if (n.baru) onBaca();
          }}
          className={`flex min-w-0 flex-1 gap-4 py-4 hover:text-ceri ${FOKUS}`}
        >
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-xl ${n.baru ? "bg-ceri text-white" : "bg-kabut text-redup"}`}
          >
            <Ikon aria-hidden="true" size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span
              className={`block leading-snug wrap-anywhere ${n.baru ? "font-bold" : "font-semibold"}`}
            >
              {n.judul}
              {n.baru && <span className="sr-only">, belum dibaca</span>}
            </span>
            {n.isi && (
              <span className="block text-sm text-redup wrap-anywhere">
                {n.isi}
              </span>
            )}
            <span className="mt-0.5 block text-sm text-redup">{n.waktu}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={buang}
          aria-label={`Hapus notifikasi ${n.judul}`}
          className={`text-redup hover:text-ceri max-lg:sr-only ${gayaTombol("ikon")}`}
        >
          <Trash2 aria-hidden="true" size={20} />
        </button>
      </motion.div>
    </motion.li>
  );
}

export default function DaftarNotif({ daftar: asal }) {
  const [daftar, setDaftar] = useState(asal);
  const [dari, setDari] = useState(asal);
  const [galat, setGalat] = useState(false);
  // Ada notifikasi baru masuk selama halamannya terbuka
  if (dari !== asal) {
    setDari(asal);
    setDaftar(asal);
  }
  const baru = daftar.filter((n) => n.baru).length;
  useEffect(() => {
    if (!baru) navigator.clearAppBadge?.()?.catch(() => {});
  }, [baru]);

  // Langsung berubah di layar, dan dikembalikan kalau servernya gagal
  const kerjakan = async (ubah, isi) => {
    const semula = daftar;
    setGalat(false);
    setDaftar(ubah);
    const hasil = await tandaiNotif(isi).catch(() => null);
    if (hasil?.ok) return;
    setDaftar(semula);
    setGalat(true);
  };
  const sudah = (n) => ({ ...n, baru: false });

  return (
    <>
      {daftar.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <p className="mr-auto text-redup max-lg:w-full">
            {baru ? `${baru} belum dibaca` : "Semua sudah dibaca"}
            <span className="lg:hidden">. Geser ke kiri untuk menghapus.</span>
          </p>
          <button
            type="button"
            disabled={!baru}
            onClick={() =>
              kerjakan((d) => d.map(sudah), {
                id: daftar[0].id,
                semua: true,
              })
            }
            className={`whitespace-nowrap max-lg:grow max-lg:px-2.5! max-lg:text-[15px] ${gayaTombol("teks")}`}
          >
            <CheckCheck aria-hidden="true" size={18} />
            Tandai semua dibaca
          </button>
          <button
            type="button"
            onClick={() =>
              window.confirm("Hapus semua notifikasi dari daftarmu?") &&
              kerjakan(() => [], {
                id: daftar[0].id,
                semua: true,
                hapus: true,
              })
            }
            className={`text-ceri whitespace-nowrap max-lg:grow max-lg:px-2.5! max-lg:text-[15px] ${gayaTombol("teks")}`}
          >
            <Trash2 aria-hidden="true" size={18} />
            Hapus semua
          </button>
        </div>
      )}
      <p role="alert" className="mb-3 font-semibold text-ceri empty:hidden">
        {galat && "Belum berhasil. Cek internet, lalu coba lagi."}
      </p>
      {daftar.length ? (
        <ul className="overflow-hidden max-lg:rounded-2xl max-lg:bg-white lg:border-t lg:border-garis">
          <AnimatePresence initial={false}>
            {daftar.map((n) => (
              <Baris
                key={n.id}
                n={n}
                onBaca={() =>
                  kerjakan(
                    (d) => d.map((y) => (y.id === n.id ? sudah(y) : y)),
                    { id: n.id },
                  )
                }
                onHapus={() =>
                  kerjakan((d) => d.filter((y) => y.id !== n.id), {
                    id: n.id,
                    hapus: true,
                  })
                }
              />
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <Kosong>
          Belum ada notifikasi. Pesanan dan pembayaran baru akan muncul di sini.
        </Kosong>
      )}
    </>
  );
}
