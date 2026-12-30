"use client";

import { ArrowLeft, ArrowRight, Cat } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  FOKUS,
  JUDUL,
  TAUTAN,
  TOMBOL_KECIL,
  WADAH,
} from "@/components/landing/gaya";
import { Kepala } from "@/components/admin/Bagian";
import { ADEGAN } from "./AdeganPesan";

const LANGKAH = [
  {
    id: "tema",
    judul: "Coba temanya dulu",
    ket: "Tidak perlu daftar. Isi nama dan fotomu, lihat hasilnya di semua tema, lalu tekan Simpan draf.",
    tautan: ["/coba", "Coba isi"],
  },
  {
    id: "daftar",
    judul: "Daftar akun",
    ket: "Isi email, nomor WhatsApp, dan kata sandi. Buka emailmu, lalu klik link konfirmasinya.",
    tautan: ["/register", "Daftar"],
  },
  {
    id: "buat",
    judul: "Buat undangan",
    ket: "Pilih tema, dan draf yang tadi kamu simpan langsung terisi. Bisa ganti template kapan saja, datanya tetap.",
    tautan: ["/user/buat", "Buat undangan"],
  },
  {
    id: "isi",
    judul: "Lengkapi isinya",
    ket: "Jam, tempat, foto, cerita, lagu, dan rekening hadiah. Tekan Simpan draf kalau sudah.",
    tautan: ["/user", "Undangan saya"],
  },
  {
    id: "checkout",
    judul: "Checkout",
    ket: "Buka Keranjang. Tambah RekaBooth, RekaVoice, atau GaleryManten kalau mau, pakai kode promo, dan pilih invoice dikirim ke mana.",
    tautan: ["/user/bayar", "Buka keranjang"],
  },
  {
    id: "bayar",
    judul: "Bayar sekali",
    ket: "Transfer sesuai totalnya, lalu kirim foto buktinya. Undangan dan tambahannya dibayar bersamaan.",
  },
  {
    id: "tayang",
    judul: "Tayangkan",
    ket: "Admin mengecek pembayaranmu, biasanya di hari yang sama. Setelah lunas, cek sekali lagi lalu tekan Tayangkan undangan. Sesudah tayang, isinya dikunci.",
  },
  {
    id: "uji",
    judul: "Coba buka sendiri",
    ket: "Kirim linknya ke HP-mu dulu. Cek nama, tanggal, peta, dan lagunya sebelum disebar. Ada yang salah? Minta admin membetulkan.",
  },
  {
    id: "sebar",
    judul: "Sebar lewat WhatsApp",
    ket: "Buka WA Blast dan masukkan daftar tamu, bisa dari Excel. Tiap tamu dapat pesan dan link dengan namanya sendiri.",
    tautan: ["/user/blast", "Buka WA Blast"],
  },
  {
    id: "jawaban",
    judul: "Lihat siapa yang datang",
    ket: "Jawaban hadir, jumlah orang, dan doa dari tamu masuk ke akunmu.",
    tautan: ["/user/tamu", "Jawaban tamu"],
  },
  {
    id: "drive",
    judul: "Lihat foto dari tamu",
    ket: "Kalau memakai RekaBooth, semua hasil foto tamu tersimpan di Google Drive milikmu sendiri. Bisa dibuka dan diunduh kapan saja.",
    tautan: ["/user/booth", "RekaBooth saya"],
  },
  {
    id: "testimoni",
    judul: "Tulis testimoni, kalau mau",
    ket: "Senang dengan hasilnya? Ceritakan ke pasangan lain. Tidak wajib, boleh dilewati.",
  },
];

// Di akun pelanggan, mencoba tema dan mendaftar sudah lewat
const LANGKAH_AKUN = LANGKAH.filter((l) => !["tema", "daftar"].includes(l.id));

const ULANG = 5600;

function Hp({ id, bahan }) {
  const Isi = ADEGAN[id];
  const [putaran, setPutaran] = useState(0);
  // Diputar ulang selama langkahnya masih dibuka
  useEffect(() => {
    const t = setInterval(() => setPutaran((n) => n + 1), ULANG);
    return () => clearInterval(t);
  }, [id]);
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto aspect-9/16 h-[min(400px,43dvh)] overflow-hidden rounded-[30px] border-[7px] border-tinta bg-white text-tinta shadow-[0_24px_50px_-22px_rgb(31_27_29/0.6)] lg:h-[min(560px,72dvh)] lg:rounded-[38px]"
    >
      {/* Isinya digambar selebar 270px lalu diperkecil mengikuti bingkai HP */}
      <div className="@container absolute inset-0">
        <div
          className="h-[494px] w-[270px] origin-top-left"
          style={{ transform: "scale(tan(atan2(100cqw, 270px)))" }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${id}-${putaran}`}
              className="relative h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Isi {...bahan} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// Panduan dari membuka web sampai menerima jawaban tamu. HP: satu langkah per
// layar. Laptop: daftar langkah di samping peraganya. dalam: dibuka di akun
// pelanggan, jadi judulnya mengikuti halaman lain di sana.
export default function CaraPesan({
  tema,
  bingkai,
  harga,
  hargaBooth,
  dalam = false,
}) {
  const daftar = dalam ? LANGKAH_AKUN : LANGKAH;
  const [kini, setKini] = useState(0);
  const atas = useRef(null);
  const l = daftar[kini];
  const bahan = { tema, bingkai, harga, hargaBooth };
  const pindah = (i) => {
    setKini(i);
    if (window.innerWidth < 1024)
      atas.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const akhir = kini === daftar.length - 1;
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`leading-[1.55] ${dalam ? "" : `${WADAH} pt-8 pb-16 lg:pt-16 lg:pb-28`}`}
      >
        {dalam ? (
          <Kepala judul="Cara pesan">
            Dari undangan kosong sampai jawaban tamu masuk.
          </Kepala>
        ) : (
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <h1 className={JUDUL}>Cara pesan</h1>
            <Link href="/?tutor=1" className={`${TAUTAN} ${FOKUS}`}>
              <Cat aria-hidden="true" size={20} />
              Ditemani Oyen
            </Link>
          </div>
        )}
        <div
          ref={atas}
          className={`grid scroll-mt-20 items-start gap-6 ${dalam ? "" : "mt-6 lg:mt-10"} lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16`}
        >
          <div className="rounded-3xl bg-kuning px-5 py-5 lg:sticky lg:top-24 lg:rounded-lg lg:py-12">
            <Hp id={l.id} bahan={bahan} />
          </div>

          <section aria-live="polite" className="lg:hidden">
            <div aria-hidden="true" className="flex gap-1">
              {daftar.map((x, i) => (
                <span
                  key={x.id}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= kini ? "bg-ceri" : "bg-garis"}`}
                />
              ))}
            </div>
            <p className="mt-4 text-redup">
              Langkah {kini + 1} dari {daftar.length}
            </p>
            <div className="min-h-34">
              <h2 className="text-[28px] leading-tight font-bold tracking-[-0.03em]">
                {l.judul}
              </h2>
              <p className="mt-1.5 text-pretty">{l.ket}</p>
            </div>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                disabled={!kini}
                onClick={() => pindah(kini - 1)}
                aria-label="Langkah sebelumnya"
                className={`disabled:opacity-40 ${TAUTAN} min-h-12 ${FOKUS}`}
              >
                <ArrowLeft aria-hidden="true" size={20} />
              </button>
              {akhir ? (
                <Link
                  href={dalam ? "/user/buat" : "/coba"}
                  className={`flex-1 ${TOMBOL_KECIL} ${FOKUS}`}
                >
                  {dalam ? "Buat undangan" : "Mulai coba"}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => pindah(kini + 1)}
                  className={`flex-1 ${TOMBOL_KECIL} ${FOKUS}`}
                >
                  Lanjut
                  <ArrowRight aria-hidden="true" size={20} />
                </button>
              )}
            </div>
          </section>

          <ol>
            {daftar.map((x, i) => {
              const buka = i === kini;
              return (
                <li key={x.id} className="border-t-[1.5px] border-garis">
                  <button
                    type="button"
                    aria-current={buka ? "step" : undefined}
                    onClick={() => pindah(i)}
                    className={`flex min-h-13 w-full cursor-pointer items-center gap-4 py-2.5 text-left text-lg transition-colors hover:text-ceri lg:min-h-15 lg:text-xl ${buka ? "font-bold text-ceri" : "font-semibold"} ${FOKUS}`}
                  >
                    <span className="w-6 shrink-0 text-right tabular-nums">
                      {i + 1}
                    </span>
                    {x.judul}
                  </button>
                  <div
                    className={`max-lg:hidden ${buka ? "" : "hidden"} pb-5 pl-10`}
                  >
                    <p className="max-w-[52ch] text-pretty">{x.ket}</p>
                    {x.tautan && (
                      <Link
                        href={x.tautan[0]}
                        className={`mt-3 ${TAUTAN} ${FOKUS}`}
                      >
                        {x.tautan[1]}
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </MotionConfig>
  );
}
