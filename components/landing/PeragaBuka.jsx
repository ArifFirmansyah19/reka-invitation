"use client";

import {
  CalendarHeart,
  Heart,
  LockKeyhole,
  MapPin,
  MousePointerClick,
  X,
} from "lucide-react";
import { animate, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useKata } from "@/lib/bahasa";
import { BERBUNGA } from "@/lib/kelompok";
import { sisaHari, uraiTanggal } from "@/lib/tanggal";
import Sampul from "./Sampul";

const HALUS = [0.4, 0, 0.2, 1];

// Lama tiap adegan sampai layarnya ditutup lagi, dalam milidetik
export const LAMA_BUKA = { undangan: 9400, ulang: 5200, tema: 7000 };

// Menjalankan urutan adegan selama layarnya terbuka
function useUrutan(jalan) {
  const isi = useRef(jalan);
  useEffect(() => {
    let batal = false;
    let pewaktu;
    let gerak;
    const tunggu = (ms) =>
      new Promise((lanjut) => {
        pewaktu = setTimeout(() => !batal && lanjut(), ms);
      });
    const gulir = (kotak, ke, detik) => {
      gerak = animate(kotak.scrollTop, ke, {
        duration: detik,
        ease: HALUS,
        onUpdate: (n) => {
          kotak.scrollTop = n;
        },
      });
      return tunggu(detik * 1000);
    };
    isi.current({ tunggu, gulir });
    return () => {
      batal = true;
      clearTimeout(pewaktu);
      gerak?.stop();
    };
  }, []);
}

const Jari = ({ className = "" }) => (
  <motion.span
    className={`pointer-events-none absolute z-20 text-tinta ${className}`}
    initial={{ opacity: 0, x: 34, y: 34 }}
    animate={{ opacity: 1, x: 0, y: 0, scale: [1, 1, 0.76, 1] }}
    exit={{ opacity: 0 }}
    transition={{
      duration: 0.45,
      scale: { duration: 0.9, times: [0, 0.55, 0.75, 1] },
    }}
  >
    <MousePointerClick size={36} className="fill-white" />
  </motion.span>
);

// Halaman yang terbuka di atas obrolan, seperti link dibuka dari WhatsApp
function Browser({ alamat, warna, kotak, children }) {
  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ duration: 0.42, ease: [0.2, 0.8, 0.2, 1] }}
      className="absolute inset-0 z-20 flex flex-col overflow-hidden rounded-t-2xl bg-white"
    >
      <div className="flex min-h-11 shrink-0 items-center gap-2.5 border-b border-garis bg-white px-3.5 text-tinta">
        <X size={20} className="shrink-0" />
        <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-kabut px-3 py-1.5 text-sm">
          <LockKeyhole size={13} className="shrink-0 text-redup" />
          <span className="truncate">{alamat}</span>
        </span>
      </div>
      <div
        ref={kotak}
        className="relative min-h-0 flex-1 overflow-hidden"
        style={{ background: warna }}
      >
        {children}
      </div>
    </motion.div>
  );
}

const Muncul = ({ children, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 26 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.4 }}
    transition={{ duration: 0.6, ease: HALUS }}
    className={className}
  >
    {children}
  </motion.div>
);

// Yang baru direvisi disorot sebentar supaya perubahannya terlihat
const Sorot = ({ nyala, warna, children }) => (
  <span className="relative inline-block">
    {nyala && (
      <motion.span
        className="absolute -inset-x-3 -inset-y-1.5 rounded-xl border-2"
        style={{ borderColor: warna }}
        initial={{ opacity: 0, scale: 1.25 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 1.5 }}
      />
    )}
    <span className="relative">{children}</span>
  </span>
);

// Undangan buatan admin. baru: "nama", "tanggal", atau "jam" untuk hasil
// revisi, jadi langsung dibuka di bagian itu.
export function BukaUndangan({ tema, isi, baru, alamat }) {
  const kata = useKata();
  const kotak = useRef(null);
  const rinci = useRef(null);
  const [tahap, setTahap] = useState(baru ? "terbuka" : "sampul");
  const tanggal = kata.en
    ? new Date(`${isi.tanggal}T00:00:00`).toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : uraiTanggal(isi.tanggal).panjang;
  const { gelap, aksen, font } = tema;

  useUrutan(async ({ tunggu, gulir }) => {
    const k = kotak.current;
    const dasar = () => Math.max(0, rinci.current.offsetTop - k.clientHeight);
    if (baru) {
      k.scrollTop = dasar();
      await tunggu(500);
      await gulir(k, rinci.current.offsetTop, 0.9);
      return;
    }
    // Dari atas sampul turun ke namanya, dibuka, lalu dibaca ke bawah
    await tunggu(700);
    await gulir(k, dasar(), 1.3);
    setTahap("tekan");
    await tunggu(1000);
    setTahap("terbuka");
    await tunggu(300);
    await gulir(k, rinci.current.offsetTop, 1.4);
    await tunggu(1300);
    await gulir(k, k.scrollHeight - k.clientHeight, 1.3);
  });

  return (
    <Browser alamat={alamat} warna={gelap} kotak={kotak}>
      <div className="relative">
        <Sampul
          tema={tema}
          wanita={isi.wanita}
          pria={isi.pria}
          tanggal={isi.tanggal}
          foto={[isi.foto]}
        />
        <div className="flex h-20 items-center justify-center">
          {tahap !== "terbuka" && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center"
            >
              <motion.span
                animate={{ scale: tahap === "tekan" ? [1, 1, 0.92, 1] : 1 }}
                transition={{ duration: 0.9, times: [0, 0.55, 0.75, 1] }}
                className="relative rounded-full px-6 py-3 text-sm font-bold shadow-[0_4px_16px_rgb(0_0_0/0.35)]"
                style={{ background: aksen, color: gelap }}
              >
                {kata("Buka undangan", "Open invitation")}
                {tahap === "tekan" && <Jari className="-right-3 -bottom-5" />}
              </motion.span>
            </motion.span>
          )}
        </div>
      </div>
      <div
        ref={rinci}
        className="flex min-h-full flex-col items-center justify-center gap-5 bg-cover px-5 py-8 text-center text-white"
        style={{
          backgroundImage: `linear-gradient(${gelap}, ${gelap}b8 45%, ${gelap}), url("${isi.foto.url}")`,
          backgroundPosition: isi.foto.posisi,
        }}
      >
        <Muncul>
          <p
            className="text-[34px] leading-tight"
            style={{ color: aksen, fontFamily: font }}
          >
            <Sorot nyala={baru === "nama"} warna={aksen}>
              {isi.wanita} & {isi.pria}
            </Sorot>
          </p>
        </Muncul>
        <Muncul className="flex flex-col items-center gap-2">
          <CalendarHeart size={26} style={{ color: aksen }} />
          <p className="text-lg font-bold">
            <Sorot nyala={baru === "tanggal"} warna={aksen}>
              {tanggal}
            </Sorot>
          </p>
          <p className="text-white/85">
            <Sorot nyala={baru === "jam"} warna={aksen}>
              {kata("Akad", "Ceremony")} {isi.jam ?? "08.00"} WIB
            </Sorot>
          </p>
        </Muncul>
        <Muncul className="flex gap-2.5">
          {[
            [Math.max(0, sisaHari(isi.tanggal)), kata("hari", "days")],
            ["09", kata("jam", "hours")],
            ["24", kata("menit", "minutes")],
          ].map(([n, nama]) => (
            <span
              key={nama}
              className="w-18 rounded-xl bg-white/15 py-2 leading-tight"
            >
              <span className="block text-2xl font-bold tabular-nums">{n}</span>
              <span className="text-xs">{nama}</span>
            </span>
          ))}
        </Muncul>
        <Muncul>
          <span
            className="flex items-center gap-2 rounded-full border-[1.5px] px-5 py-2.5 text-sm font-bold"
            style={{ borderColor: aksen, color: aksen }}
          >
            <MapPin size={17} />
            {kata("Lihat lokasi", "See the venue")}
          </span>
        </Muncul>
      </div>
      <div className="grid gap-3 px-4 pt-3 pb-5">
        <Muncul>
          <span
            className="block aspect-4/3 rounded-xl bg-cover"
            style={{
              backgroundImage: `url("${isi.foto.url}")`,
              backgroundPosition: isi.foto.posisi,
            }}
          />
        </Muncul>
        <Muncul className="rounded-xl bg-white/12 p-4 text-center text-sm font-bold text-white">
          {kata("Kirim ucapan dan doa", "Leave your wishes")}
        </Muncul>
      </div>
    </Browser>
  );
}

// Halaman /tema?isi=bunga: dilihat semua dulu, baru dipilih satu
export function BukaTema({ tema, pilih, alamat }) {
  const kata = useKata();
  const kotak = useRef(null);
  const [tahap, setTahap] = useState(0);
  const daftar = BERBUNGA.map((id) => tema.find((t) => t.id === id)).filter(
    Boolean,
  );
  useUrutan(async ({ tunggu, gulir }) => {
    const k = kotak.current;
    await tunggu(1300);
    await gulir(k, k.scrollHeight - k.clientHeight, 1.5);
    await tunggu(800);
    setTahap(1);
    await tunggu(650);
    setTahap(2);
  });
  return (
    <Browser alamat={alamat} warna="#fff" kotak={kotak}>
      <div className="px-4 py-4 text-tinta">
        <p className="mb-3 text-xl leading-tight font-bold tracking-[-0.03em]">
          {kata("Tema yang ada bunganya", "Themes with flowers")}
        </p>
        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          {daftar.map((t) => {
            const ini = t.id === pilih;
            return (
              <div key={t.id} className="relative">
                <motion.span
                  className="relative block overflow-hidden rounded-xl"
                  animate={{ scale: ini && tahap === 2 ? [1, 0.95, 1] : 1 }}
                  transition={{ duration: 0.4 }}
                >
                  <Sampul
                    tema={t}
                    wanita="Naya"
                    pria="Raka"
                    tanggal="2027-02-27"
                  />
                  {ini && tahap === 2 && (
                    <span className="absolute inset-0 rounded-xl border-4 border-ceri" />
                  )}
                </motion.span>
                {ini && tahap === 2 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 14 }}
                    className="absolute -top-2 -right-2 z-10 grid size-10 place-items-center rounded-full bg-ceri text-white"
                  >
                    <Heart size={20} className="fill-white" />
                  </motion.span>
                )}
                {ini && tahap > 0 && <Jari className="top-1/2 left-1/2" />}
                <span className="mt-1.5 block font-bold">{t.nama}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Browser>
  );
}
