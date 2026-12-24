"use client";

import {
  ArrowLeft,
  Camera,
  Download,
  HardDriveUpload,
  RotateCcw,
  SwitchCamera,
} from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import Stiker from "@/components/landing/Stiker";
import { FOKUS } from "@/components/landing/gaya";
import { CONTOH } from "@/lib/contoh";
import { rapikanNama } from "@/lib/drive";
import { buatStrip, jepretVideo, muatGambar } from "@/lib/strip";
import { uraiTanggal } from "@/lib/tanggal";
import MiniStrip from "./MiniStrip";

const KARTU =
  "rounded-2xl bg-white p-4 lg:rounded lg:border lg:border-garis lg:p-5";
const tidur = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

const GALAT_KAMERA = {
  NotAllowedError:
    "Kameranya belum diizinkan. Buka pengaturan browser, izinkan kamera untuk web ini, lalu coba lagi.",
  NotFoundError: "Tidak ada kamera di perangkat ini. Coba buka dari HP.",
  NotReadableError:
    "Kameranya sedang dipakai aplikasi lain. Tutup dulu aplikasi itu.",
};

// Kamera menyala selama komponen ini tampil, lalu dimatikan
function useKamera(videoRef, depan, menyala) {
  const [keadaan, setKeadaan] = useState({ siap: false, galat: "" });
  useEffect(() => {
    if (!menyala) return;
    let batal = false;
    let aliran;
    (async () => {
      try {
        aliran = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: depan ? "user" : "environment",
            width: { ideal: 1920 },
            height: { ideal: 1440 },
          },
        });
        if (batal) return aliran.getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = aliran;
        await videoRef.current.play();
        if (!batal) setKeadaan({ siap: true, galat: "" });
      } catch (e) {
        if (!batal)
          setKeadaan({
            siap: false,
            galat:
              GALAT_KAMERA[e.name] ??
              "Kameranya belum bisa dibuka. Coba lagi, atau pakai browser lain.",
          });
      }
    })();
    return () => {
      batal = true;
      aliran?.getTracks().forEach((t) => t.stop());
      setKeadaan({ siap: false, galat: "" });
    };
  }, [videoRef, depan, menyala]);
  return keadaan;
}

// Contoh template dulu, lalu kamera, hasil strip, simpan atau unduh. Kamera baru
// menyala setelah tombol Coba sekarang ditekan. Dipakai admin saat
// mencoba dan tamu di acaranya. onSimpan(nama, foto) mengembalikan kabar berhasil
// atau melempar Error. halangan berisi alasan kenapa belum boleh jepret.
// kepala: judul halaman. Kalau ada pemilih, di laptop isinya jadi dua kolom:
// pilihan di kiri dan contoh, kamera, atau hasilnya di kanan.
// pengubah: isian nama dan tulisan. pemilih: deretan template, tampil sebelum kamera dibuka dan sesudah foto jadi.
export default function FotoBooth({
  desain,
  judul,
  tanggal,
  namaAwal = "",
  halangan = "",
  onSimpan,
  onSibuk,
  pemilih,
  pengubah,
  kepala,
}) {
  const videoRef = useRef(null);
  const stikerRef = useRef(null);
  const namaRef = useRef(null);
  const atasRef = useRef(null);
  const [mulai, setMulai] = useState(false);
  const [nama, setNama] = useState(namaAwal);
  const [depan, setDepan] = useState(true);
  const [mundur, setMundur] = useState(0);
  const [foto, setFoto] = useState([]);
  // Ditetapkan saat mulai jepret, jadi ganti template sesudahnya tetap aman
  const [target, setTarget] = useState(0);
  const [strip, setStrip] = useState(null);
  // Bertambah tiap kali diminta menyusun lagi tanpa menjepret ulang
  const [susun, setSusun] = useState(0);
  const [gagalSusun, setGagalSusun] = useState(false);
  const [proses, setProses] = useState(false);
  const [tersimpan, setTersimpan] = useState(false);
  const [kabar, setKabar] = useState(null);

  // Nama acara admin bisa saja bukan nama pasangan, jadi pakai nama contoh
  const [satu, dua] = (judul ?? "").split(" & ");
  const contoh = {
    wanita: dua ? satu : CONTOH.wanita.panggilan,
    pria: dua ?? CONTOH.pria.panggilan,
    tanggal: tanggal || CONTOH.tanggal,
  };
  const jumlah = desain.tetap?.jumlah ?? 3;
  const lengkap = target > 0 && foto.length === target;
  const memotret = mundur > 0 || (foto.length > 0 && !lengkap);
  const kamera = useKamera(videoRef, depan, mulai && !lengkap);
  const namaFoto = rapikanNama(nama);
  const siapJepret = Boolean(namaFoto) && !halangan && kamera.siap;

  // Strip digambar ulang kalau template diganti setelah dijepret
  useEffect(() => {
    if (!lengkap) return;
    let batal = false;
    let url;
    (async () => {
      try {
        // Menunggu sebentar supaya tidak disusun ulang di tiap ketikan
        await tidur(200);
        if (batal) return;
        const svg = stikerRef.current.querySelector("svg");
        const huruf = (q) =>
          getComputedStyle(stikerRef.current.querySelector(q)).fontFamily;
        const gambar = svg
          ? await muatGambar(
              `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`,
            )
          : null;
        const blob = await buatStrip({
          bingkai: desain,
          foto: desain.tetap
            ? foto
            : [0, 1, 2].map((i) => foto[i % foto.length]),
          judul: judul || "RekaBooth",
          tanggal: tanggal && uraiTanggal(tanggal).pendek,
          huruf: { nama: huruf("[data-judul]"), isi: huruf("[data-isi]") },
          stiker: gambar,
          hurufTeks: [...stikerRef.current.querySelectorAll("[data-teks]")].map(
            (el) => getComputedStyle(el).fontFamily,
          ),
        });
        if (batal) return;
        url = URL.createObjectURL(blob);
        setStrip({ blob, url });
      } catch (galat) {
        if (batal) return;
        console.error(galat);
        setGagalSusun(true);
        setKabar({
          galat: "Fotonya belum tersusun. Cek internet, lalu coba lagi.",
        });
      }
    })();
    return () => {
      batal = true;
      if (url) URL.revokeObjectURL(url);
      setStrip(null);
      setGagalSusun(false);
    };
  }, [lengkap, foto, desain, judul, tanggal, susun]);

  const buka = (nyala) => {
    setKabar(null);
    setMulai(nyala);
    // Contoh fotonya tinggi, jadi layar dikembalikan ke atas
    requestAnimationFrame(() =>
      atasRef.current?.scrollIntoView({ block: "start" }),
    );
  };

  const jepret = async () => {
    setKabar(null);
    if (!namaFoto) {
      setKabar({ galat: "Isi nama foto dulu, baru bisa jepret." });
      namaRef.current.focus();
      return;
    }
    if (halangan) return setKabar({ galat: halangan });
    onSibuk?.(true);
    const hasil = [];
    setTarget(jumlah);
    for (let i = 0; i < jumlah; i++) {
      for (let n = 3; n > 0; n--) {
        setMundur(n);
        await tidur(900);
      }
      setMundur(0);
      // Halamannya bisa saja sudah ditutup di tengah hitungan
      if (!videoRef.current?.videoWidth) {
        setFoto([]);
        break;
      }
      hasil.push(jepretVideo(videoRef.current, depan, desain.tetap?.tegak));
      setFoto([...hasil]);
      await tidur(500);
    }
    onSibuk?.(false);
  };

  const ulangi = () => {
    setFoto([]);
    setKabar(null);
    setTersimpan(false);
    if (tersimpan) setNama("");
  };

  const simpan = async () => {
    setProses(true);
    onSibuk?.(true);
    setKabar(null);
    try {
      setKabar({ pesan: await onSimpan(namaFoto, strip.blob) });
      setTersimpan(true);
    } catch (galat) {
      setKabar({ galat: galat.message });
    }
    setProses(false);
    onSibuk?.(false);
  };

  // Di laptop lebarnya mengikuti tinggi layar, jadi contohnya selalu utuh
  const banding = 310 / (desain.tetap?.tinggi ?? 785);
  const kolom = (kelas) => (pemilih ? `contents ${kelas}` : "contents");

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={atasRef}
        className={`flex min-w-0 scroll-mt-4 flex-col gap-4 max-lg:scroll-mt-20 ${pemilih ? `lg:grid lg:items-start lg:gap-x-14 ${mulai && !lengkap ? "lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : "lg:grid-cols-[minmax(0,1fr)_380px]"}` : ""}`}
      >
        {/* Bahan untuk menggambar strip: stiker dan nama font yang dipakai */}
        <div ref={stikerRef} aria-hidden="true" className="fixed -left-[999px]">
          <Stiker jenis={desain.desain} className="size-16" />
          <span data-judul style={{ fontFamily: desain.font }}>
            a
          </span>
          <span data-isi>a</span>
          {desain.tetap?.teks.map((t, i) => (
            <span
              key={i}
              data-teks
              style={{ fontFamily: `var(--font-${t.huruf}), serif` }}
            >
              a
            </span>
          ))}
        </div>

        <div className={kolom("lg:flex lg:flex-col lg:gap-5")}>
          <div className="order-1 flex min-w-0 flex-col gap-4">
            {kepala && (
              <div className={mulai ? "max-lg:hidden" : ""}>{kepala}</div>
            )}
            {!mulai ? (
              pemilih
            ) : (
              <>
                {!lengkap && (
                  <button
                    type="button"
                    disabled={memotret}
                    onClick={() => buka(false)}
                    className={`gap-2 self-start ${gayaTombol("teks")}`}
                  >
                    <ArrowLeft aria-hidden="true" size={19} />
                    {pemilih ? "Ganti template" : "Tutup kamera"}
                  </button>
                )}
                <section className={KARTU}>
                  <Kolom
                    label="Nama foto"
                    ket="Wajib diisi sebelum jepret. Nama ini jadi nama filenya."
                  >
                    <input
                      ref={namaRef}
                      value={nama}
                      maxLength={60}
                      disabled={memotret || proses || tersimpan}
                      onChange={(e) => {
                        setNama(e.target.value);
                        setKabar(null);
                      }}
                      placeholder="Misalnya Keluarga Om Hani"
                      autoComplete="off"
                      className={KOLOM}
                    />
                  </Kolom>
                </section>
              </>
            )}
          </div>
          <div className="order-3 flex min-w-0 flex-col gap-4 empty:hidden">
            {!mulai && pengubah}
            {kabar && (
              <p
                role={kabar.galat ? "alert" : "status"}
                className={`rounded-2xl bg-white px-4 py-3 font-semibold lg:rounded ${kabar.galat ? "text-ceri" : "text-hijau-tua"}`}
              >
                {kabar.galat ?? kabar.pesan}
              </p>
            )}
            {lengkap && (
              <div className="flex flex-wrap gap-3">
                {gagalSusun && (
                  <button
                    type="button"
                    onClick={() => {
                      setKabar(null);
                      setSusun((n) => n + 1);
                    }}
                    className={`max-sm:w-full ${gayaTombol("utama")}`}
                  >
                    Coba susun lagi
                  </button>
                )}
                {onSimpan && !tersimpan && !gagalSusun && (
                  <button
                    type="button"
                    disabled={!strip || !namaFoto || proses}
                    onClick={simpan}
                    className={`gap-2 max-sm:w-full ${gayaTombol("utama")}`}
                  >
                    <HardDriveUpload aria-hidden="true" size={20} />
                    {proses ? "Menyimpan" : "Simpan"}
                  </button>
                )}
                {strip && (
                  <a
                    href={strip.url}
                    download={`${namaFoto || "RekaBooth"}.jpg`}
                    className={`gap-2 ${gayaTombol("garis")}`}
                  >
                    <Download aria-hidden="true" size={19} />
                    Unduh
                  </a>
                )}
                <button
                  type="button"
                  disabled={proses}
                  onClick={ulangi}
                  className={`gap-2 ${gayaTombol("garis")}`}
                >
                  <RotateCcw aria-hidden="true" size={19} />
                  {tersimpan ? "Foto lagi" : "Ulangi"}
                </button>
              </div>
            )}
            {lengkap && pemilih && (
              <div className="mt-3">
                <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
                  Pasang ke template lain
                </h2>
                {pemilih}
              </div>
            )}
            {lengkap && pengubah}
          </div>
        </div>

        <div className={kolom("lg:sticky lg:top-6 lg:block")}>
          {!mulai ? (
            <>
              <div
                className={`relative order-2 grid place-items-center overflow-hidden rounded-3xl px-4 py-8 transition-colors duration-700 lg:rounded-lg ${pemilih ? "lg:h-[calc(100dvh-130px)] lg:max-h-205 lg:min-h-100 lg:py-0" : ""}`}
                style={{ background: desain.latar }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={desain.id}
                    initial={{ opacity: 0, y: 70, rotate: 5, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -50, rotate: -5, scale: 0.94 }}
                    transition={{
                      type: "spring",
                      stiffness: 130,
                      damping: 20,
                      opacity: { duration: 0.35 },
                    }}
                    style={{ "--banding": banding }}
                    className={`w-[min(230px,62vw)] ${pemilih ? "lg:w-[min(330px,calc((min(100dvh,950px)-190px)*var(--banding)))]" : ""}`}
                  >
                    {/* Bergoyang pelan, seperti foto yang digantung */}
                    <motion.div
                      className="origin-top shadow-[0_14px_36px_rgb(0_0_0/0.24)]"
                      animate={{ rotate: [-1.1, 1.1], y: [0, -7] }}
                      transition={{
                        duration: 3.8,
                        repeat: Infinity,
                        repeatType: "mirror",
                        ease: "easeInOut",
                      }}
                    >
                      <MiniStrip bingkai={desain} pasangan={contoh} pas hidup />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => buka(true)}
                className={`order-2 w-full gap-2 ${pemilih ? "z-10 shadow-[0_6px_20px_rgb(0_0_0/0.25)] max-lg:sticky max-lg:bottom-[calc(0.75rem+env(safe-area-inset-bottom))] lg:mt-4 lg:min-h-14 lg:text-lg" : ""} ${gayaTombol("utama")}`}
              >
                <Camera aria-hidden="true" size={20} />
                Coba sekarang
              </motion.button>
            </>
          ) : (
            <motion.section
              key={lengkap ? "hasil" : "kamera"}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              className={`order-2 overflow-hidden rounded-3xl transition-colors duration-700 lg:rounded-lg ${pemilih ? "" : "p-4 lg:p-6"}`}
              style={{ background: desain.latar }}
            >
              {lengkap ? (
                strip ? (
                  <motion.img
                    key={strip.url}
                    src={strip.url}
                    alt={`Hasil foto ${namaFoto}`}
                    className="mx-auto max-h-[72dvh] w-auto lg:max-h-[calc(100dvh-60px)]"
                    initial={{ opacity: 0, y: -40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 110, damping: 20 }}
                  />
                ) : (
                  <p
                    role="status"
                    className="grid min-h-[60dvh] place-items-center font-semibold"
                  >
                    {gagalSusun ? "Foto belum tersusun" : "Menyusun foto"}
                  </p>
                )
              ) : (
                <>
                  <div
                    className={`relative overflow-hidden rounded-2xl bg-tinta ${desain.tetap?.tegak ? "mx-auto aspect-[310/551] w-[min(100%,calc(74dvh*310/551))]" : "aspect-4/3"}`}
                  >
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className={`size-full object-cover ${depan ? "-scale-x-100" : ""}`}
                    />
                    {/* Bingkainya ikut terlihat, jadi tamu tahu harus berdiri di mana */}
                    {desain.tetap?.tegak && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={desain.hiasan}
                        alt=""
                        className="pointer-events-none absolute inset-0 size-full max-w-none"
                      />
                    )}
                    {kamera.galat && (
                      <p
                        role="alert"
                        className="absolute inset-0 grid place-items-center bg-tinta p-6 text-center font-semibold text-white"
                      >
                        {kamera.galat}
                      </p>
                    )}
                    {mundur > 0 && (
                      <motion.p
                        key={mundur}
                        initial={{ scale: 1.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
                        aria-live="assertive"
                        className="absolute inset-0 grid place-items-center text-[120px] font-extrabold text-white [text-shadow:0_2px_24px_rgb(0_0_0/0.6)]"
                      >
                        {mundur}
                      </motion.p>
                    )}
                    {foto.length > 0 && (
                      <motion.span
                        key={`kilat-${foto.length}`}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-white"
                        initial={{ opacity: 0.9 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                      />
                    )}
                    <button
                      type="button"
                      disabled={memotret}
                      onClick={() => setDepan(!depan)}
                      aria-label="Ganti kamera depan atau belakang"
                      title="Ganti kamera"
                      className={`absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-tinta/60 text-white disabled:hidden ${FOKUS}`}
                    >
                      <SwitchCamera aria-hidden="true" size={21} />
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <p role="status" className="font-semibold text-tinta">
                      {memotret
                        ? target > 1
                          ? `Foto ${Math.min(foto.length + 1, target)} dari ${target}`
                          : "Siap-siap"
                        : `${jumlah} foto sekali jepret`}
                    </p>
                    <button
                      type="button"
                      disabled={memotret || !kamera.siap}
                      onClick={jepret}
                      className={`gap-2 ${siapJepret ? "" : "opacity-60"} ${gayaTombol("utama")}`}
                    >
                      <Camera aria-hidden="true" size={20} />
                      Jepret
                    </button>
                  </div>
                </>
              )}
            </motion.section>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
