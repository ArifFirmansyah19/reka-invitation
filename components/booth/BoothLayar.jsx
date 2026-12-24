"use client";

import {
  Camera,
  Download,
  Frame,
  Images,
  RotateCcw,
  Send,
  SwitchCamera,
  WandSparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import StripBooth from "@/components/landing/StripBooth";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { bahanBooth } from "@/components/undangan/aksi";
import { rapikanNama } from "@/lib/drive";
import { kirimFoto } from "@/lib/kirimFoto";
import { SARINGAN, cssSaringan, saring } from "@/lib/saringan";
import { jepretVideo, muatGambar } from "@/lib/strip";
import { pasangTulisan } from "@/lib/susunan";
import BahanStrip, { susunStrip } from "./BahanStrip";
import PilihTampilan from "./PilihTampilan";
import useKamera from "./useKamera";

const tidur = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

// Foto yang sudah dijepret, digambar kecil di tempatnya
function Jepretan({ foto, saringan }) {
  const ref = useRef(null);
  useEffect(() => {
    const k = ref.current;
    const skala = Math.min(1, 480 / foto.width);
    k.width = foto.width * skala;
    k.height = foto.height * skala;
    k.getContext("2d").drawImage(foto, 0, 0, k.width, k.height);
  }, [foto]);
  return (
    <canvas
      ref={ref}
      className="absolute inset-0 size-full object-cover"
      style={{ filter: cssSaringan(saringan) }}
    />
  );
}

// Dari galeri HP, dikecilkan supaya HP lama tetap kuat
async function dariBerkas(berkas, tegak) {
  const url = URL.createObjectURL(berkas);
  try {
    const g = await muatGambar(url);
    const skala = Math.min(1, 1920 / Math.max(g.width, g.height));
    const k = document.createElement("canvas");
    k.width = Math.round(g.width * skala);
    k.height = Math.round(g.height * skala);
    k.tegak = tegak;
    k.getContext("2d").drawImage(g, 0, 0, k.width, k.height);
    return k;
  } catch {
    throw new Error("Fotonya belum bisa dibuka. Pilih foto lain, ya.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

const BULAT =
  "grid size-11 place-items-center rounded-full bg-black/55 ring-1 ring-white/30";
const KAPSUL = `inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-5 font-bold disabled:opacity-60 ${FOKUS_TERANG}`;

// Tombol ikon dengan nama di bawahnya
function Alat({ ikon: Ikon, nama, className = "", ...lain }) {
  return (
    <button
      type="button"
      className={`flex min-h-13 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-[13px] leading-none font-semibold text-white hover:bg-white/10 disabled:opacity-40 ${FOKUS_TERANG} ${className}`}
      {...lain}
    >
      <Ikon aria-hidden="true" size={22} />
      {nama}
    </button>
  );
}

// Photobooth satu layar yang terbuka di atas undangan. Urutannya: lihat contoh
// template, nyalakan kamera, jepret, lalu kirim atau unduh.
// slug kosong berarti demo, fotonya tidak dikirim ke mana pun.
export default function BoothLayar({ data, tamu, slug, onTutup }) {
  const layar = useRef(null);
  const videoRef = useRef(null);
  const bahan = useRef(null);
  const hidup = useRef(true);
  const [isi, setIsi] = useState(null);
  const [gagal, setGagal] = useState("");
  const [id, setId] = useState(null);
  const [laci, setLaci] = useState("");
  const [saringan, setSaringan] = useState("asli");
  const [menyala, setMenyala] = useState(false);
  const [depan, setDepan] = useState(true);
  const [mundur, setMundur] = useState(0);
  const [foto, setFoto] = useState([]);
  const [selesai, setSelesai] = useState(false);
  const [strip, setStrip] = useState(null);
  const [nama, setNama] = useState(tamu === "Tamu undangan" ? "" : tamu);
  const [proses, setProses] = useState(false);
  const [terkirim, setTerkirim] = useState(false);
  const [kabar, setKabar] = useState(null);

  useEffect(() => {
    hidup.current = true;
    bahanBooth(slug ?? "")
      .then((b) => {
        if (!hidup.current) return;
        if (!b?.semua?.length)
          return setGagal("Photobooth-nya belum dibuka. Coba lagi nanti, ya.");
        setIsi(b);
        setId(b.semua[0].id);
      })
      .catch(() => {
        if (hidup.current)
          setGagal("Belum bisa dibuka. Cek internet, lalu coba lagi.");
      });
    return () => {
      hidup.current = false;
    };
  }, [slug]);

  // Halaman di belakangnya diam, dan fokusnya kembali ke tombol semula
  useEffect(() => {
    const semula = document.activeElement;
    const gulir = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    layar.current.focus();
    return () => {
      document.documentElement.style.overflow = gulir;
      semula?.focus?.({ preventScroll: true });
    };
  }, []);

  const semua = useMemo(
    () => (isi ? pasangTulisan(isi.semua, isi.tulisan ?? {}) : []),
    [isi],
  );
  const desain = semua.find((b) => b.id === id) ?? semua[0];
  const pasangan = {
    wanita: isi?.tulisan?.wanita || data.wanita.panggilan,
    pria: isi?.tulisan?.pria || data.pria.panggilan,
    tanggal: data.tanggal,
  };
  const judul = `${pasangan.wanita} & ${pasangan.pria}`;
  const tegak = Boolean(desain?.tetap?.tegak);
  const jumlah = desain?.tetap?.jumlah ?? 3;
  // Kotak videonya berganti kalau bentuk templatenya berganti, jadi kameranya
  // disambungkan lagi
  const kamera = useKamera(
    videoRef,
    depan,
    menyala && !selesai && (tegak ? "tegak" : "beberapa"),
  );
  const memotret = mundur > 0 || (foto.length > 0 && !selesai);
  const namaFoto = rapikanNama(nama);

  // Disusun ulang tiap kali template atau filternya diganti
  useEffect(() => {
    if (!selesai || !desain) return;
    let batal = false;
    let url;
    (async () => {
      try {
        await tidur(150);
        if (batal) return;
        const blob = await susunStrip({
          bahan: bahan.current,
          desain,
          foto: foto.map((f) => saring(f, saringan)),
          judul,
          tanggal: data.tanggal,
        });
        if (batal) return;
        url = URL.createObjectURL(blob);
        setStrip({ blob, url });
      } catch (galat) {
        console.error(galat);
        if (!batal)
          setKabar({ galat: "Fotonya belum tersusun. Tekan Ulangi, ya." });
      }
    })();
    return () => {
      batal = true;
      if (url) URL.revokeObjectURL(url);
      setStrip(null);
    };
  }, [selesai, foto, desain, saringan, judul, data.tanggal]);

  const jepret = async () => {
    setLaci("");
    setKabar(null);
    const hasil = [];
    for (let i = 0; i < jumlah; i++) {
      for (let n = 3; n > 0; n--) {
        setMundur(n);
        await tidur(900);
        if (!hidup.current) return;
      }
      setMundur(0);
      if (!videoRef.current?.videoWidth) return setFoto([]);
      hasil.push(jepretVideo(videoRef.current, depan, tegak));
      setFoto([...hasil]);
      await tidur(650);
      if (!hidup.current) return;
    }
    setSelesai(true);
  };

  const pilihBerkas = async (e) => {
    const berkas = [...e.target.files].slice(0, jumlah);
    e.target.value = "";
    if (!berkas.length) return;
    setKabar(null);
    try {
      const hasil = await Promise.all(berkas.map((b) => dariBerkas(b, tegak)));
      if (!hidup.current) return;
      setLaci("");
      setFoto(hasil);
      setSelesai(true);
    } catch (galat) {
      setKabar({ galat: galat.message });
    }
  };

  const ulangi = () => {
    setFoto([]);
    setSelesai(false);
    setTerkirim(false);
    setKabar(null);
  };

  const kirim = async () => {
    if (!namaFoto) return setKabar({ galat: "Isi nama kamu dulu, ya." });
    setProses(true);
    setKabar(null);
    try {
      const pesan = slug
        ? await kirimFoto({
            alamat: isi.alamat,
            slug,
            nama: namaFoto,
            foto: strip.blob,
            wanita: data.wanita.panggilan,
            pria: data.pria.panggilan,
          })
        : "Ini demo. Di undangan asli, fotomu langsung masuk ke Google Drive pengantin.";
      setTerkirim(true);
      setKabar({ pesan });
    } catch (galat) {
      setKabar({ galat: galat.message });
    }
    setProses(false);
  };

  const bukaLaci = (isiLaci) => ({
    "aria-expanded": laci === isiLaci,
    disabled: memotret,
    onClick: () => setLaci(laci === isiLaci ? "" : isiLaci),
  });
  const laciTemplate = (
    <Alat ikon={Frame} nama="Template" {...bukaLaci("template")} />
  );
  const laciFilter = (
    <Alat ikon={WandSparkles} nama="Filter" {...bukaLaci("filter")} />
  );
  const video = (
    <video
      ref={videoRef}
      playsInline
      muted
      className={`absolute inset-0 size-full object-cover ${depan ? "-scale-x-100" : ""}`}
      style={{ filter: cssSaringan(saringan) }}
    />
  );
  const banding = `310 / ${desain?.tetap?.tinggi ?? 785}`;

  const isiPanggung = !desain ? (
    <p role="status" className="px-10 text-center text-lg font-semibold">
      {gagal || "Menyiapkan photobooth"}
    </p>
  ) : selesai ? (
    strip ? (
      <motion.img
        key={strip.url}
        src={strip.url}
        alt={`Hasil foto ${namaFoto}`}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
        className="absolute inset-0 m-auto max-h-full max-w-[calc(100%-16px)]"
      />
    ) : (
      <p role="status" className="text-lg font-semibold">
        Menyusun foto
      </p>
    )
  ) : tegak || !menyala ? (
    // Lebarnya mengikuti ruang yang ada, jadi bingkainya selalu utuh
    <div className="@container-size grid size-full place-items-center">
      <div
        style={{
          aspectRatio: banding,
          width: `min(100cqw, calc(100cqh * ${banding}))`,
        }}
      >
        <Pas>
          <StripBooth
            bingkai={desain}
            pasangan={pasangan}
            jepretan={0}
            isi={menyala ? () => video : undefined}
          />
        </Pas>
      </div>
    </div>
  ) : (
    // Template berisi beberapa foto: kamera besar, stripnya terisi satu-satu
    <div className="flex size-full flex-col items-center gap-3">
      <div className="relative aspect-4/3 w-full shrink-0 overflow-clip bg-white/10">
        {video}
      </div>
      <div className="@container-size grid min-h-0 w-full flex-1 place-items-center">
        <div
          style={{
            aspectRatio: banding,
            width: `min(60cqw, calc(100cqh * ${banding}))`,
          }}
        >
          <Pas>
            <StripBooth
              bingkai={desain}
              pasangan={pasangan}
              jepretan={0}
              kecil
              isi={(i) =>
                foto[i] ? (
                  <Jepretan foto={foto[i]} saringan={saringan} />
                ) : (
                  <span className="absolute inset-0 grid place-items-center bg-[#D9D4D0] text-[44px] font-bold text-[#4A4441]">
                    {i + 1}
                  </span>
                )
              }
            />
          </Pas>
        </div>
      </div>
    </div>
  );

  return (
    <motion.div
      ref={layar}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Photobooth"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex justify-center bg-black leading-normal text-white outline-none"
      onKeyDown={(e) => {
        if (e.key === "Escape") return laci ? setLaci("") : onTutup();
        if (e.key !== "Tab") return;
        const bisa = [
          ...e.currentTarget.querySelectorAll(
            "button:not(:disabled), a[href], input:not([type=file])",
          ),
        ];
        const kini = bisa.indexOf(document.activeElement);
        if (e.shiftKey ? kini <= 0 : kini === bisa.length - 1) {
          e.preventDefault();
          bisa.at(e.shiftKey ? -1 : 0)?.focus();
        }
      }}
    >
      {desain && <BahanStrip ref={bahan} desain={desain} />}
      <div className="relative flex w-full max-w-130 flex-col pt-[max(10px,env(safe-area-inset-top))] pb-[max(14px,env(safe-area-inset-bottom))]">
        <div className="relative grid min-h-0 flex-1 place-items-center px-2">
          {isiPanggung}
          {menyala && kamera.galat && !selesai && (
            <p
              role="alert"
              className="absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-2xl bg-white p-5 text-center font-semibold text-tinta"
            >
              {kamera.galat} Bisa juga pilih foto dari galeri.
            </p>
          )}
          {mundur > 0 && (
            <motion.p
              key={mundur}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
              aria-live="assertive"
              className={`pointer-events-none absolute text-[130px] leading-none font-extrabold [text-shadow:0_2px_24px_rgb(0_0_0/0.6)] ${tegak ? "" : "top-[12vw] sm:top-20"}`}
            >
              {mundur}
            </motion.p>
          )}
          {foto.length > 0 && !selesai && (
            <motion.span
              key={`kilat-${foto.length}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-white"
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          )}
        </div>

        <button
          type="button"
          aria-label="Tutup photobooth"
          onClick={onTutup}
          className={`absolute top-[max(16px,env(safe-area-inset-top))] left-4 cursor-pointer ${BULAT} ${FOKUS_TERANG}`}
        >
          <X aria-hidden="true" size={22} />
        </button>

        {menyala && !selesai && jumlah > 1 && (
          <p
            role="status"
            className="absolute top-[max(20px,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-4 py-1.5 font-semibold"
          >
            {memotret
              ? `Foto ${Math.min(foto.length + 1, jumlah)} dari ${jumlah}`
              : `${jumlah} foto`}
          </p>
        )}

        {desain && (
          <div className="shrink-0 px-4 pt-3">
            {kabar && (
              <p
                role={kabar.galat ? "alert" : "status"}
                className={`mb-3 rounded-xl px-4 py-2.5 text-center text-[15px] font-semibold ${kabar.galat ? "bg-ceri-muda text-ceri" : "bg-hijau-muda text-hijau-tua"}`}
              >
                {kabar.galat ?? kabar.pesan}
              </p>
            )}
            {selesai ? (
              <>
                {!terkirim && (
                  <div className="flex gap-2">
                    <label className="min-w-0 flex-1">
                      <span className="sr-only">Nama kamu</span>
                      <input
                        value={nama}
                        maxLength={60}
                        disabled={proses}
                        onChange={(e) => {
                          setNama(e.target.value);
                          setKabar(null);
                        }}
                        placeholder="Nama kamu"
                        autoComplete="name"
                        className="min-h-12 w-full rounded-full bg-white/15 px-5 text-base text-white placeholder:text-white/75 focus:outline-2 focus:outline-white"
                      />
                    </label>
                    <button
                      type="button"
                      disabled={!strip || proses}
                      onClick={kirim}
                      className={`shrink-0 bg-ceri text-white ${KAPSUL}`}
                    >
                      <Send aria-hidden="true" size={18} />
                      {proses ? "Mengirim" : "Kirim"}
                    </button>
                  </div>
                )}
                <div className="mt-2 grid auto-cols-fr grid-flow-col">
                  {semua.length > 1 && laciTemplate}
                  {laciFilter}
                  <Alat
                    ikon={RotateCcw}
                    nama={terkirim ? "Foto lagi" : "Ulangi"}
                    disabled={proses}
                    onClick={ulangi}
                  />
                  <a
                    href={strip?.url}
                    download={`${namaFoto || "Photobooth"}.jpg`}
                    aria-disabled={!strip}
                    className={`flex min-h-13 flex-col items-center justify-center gap-1 rounded-xl text-[13px] leading-none font-semibold hover:bg-white/10 ${FOKUS_TERANG} ${strip ? "" : "pointer-events-none opacity-40"}`}
                  >
                    <Download aria-hidden="true" size={22} />
                    Unduh
                  </a>
                </div>
              </>
            ) : (
              <div
                className={`grid items-center gap-1 ${menyala ? "grid-cols-[1fr_1fr_auto_1fr_1fr]" : "grid-cols-[56px_68px_minmax(0,1fr)]"}`}
              >
                <label
                  className={`flex min-h-13 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-[13px] leading-none font-semibold hover:bg-white/10 has-focus-visible:outline-3 has-focus-visible:outline-white ${memotret ? "pointer-events-none opacity-40" : ""}`}
                >
                  <Images aria-hidden="true" size={22} />
                  Galeri
                  <input
                    type="file"
                    accept="image/*"
                    multiple={jumlah > 1}
                    disabled={memotret}
                    onChange={pilihBerkas}
                    className="sr-only"
                  />
                </label>
                {semua.length > 1 ? laciTemplate : <span />}
                {menyala ? (
                  <button
                    type="button"
                    aria-label="Jepret"
                    disabled={memotret || !kamera.siap}
                    onClick={jepret}
                    className={`mx-1 grid size-19 cursor-pointer place-items-center rounded-full border-4 border-white transition-transform active:scale-95 disabled:opacity-50 ${FOKUS_TERANG}`}
                  >
                    <span className="size-15 rounded-full bg-white" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setLaci("");
                      setMenyala(true);
                    }}
                    className={`bg-ceri whitespace-nowrap text-white max-[380px]:px-3 ${KAPSUL}`}
                  >
                    <Camera aria-hidden="true" size={20} />
                    Nyalakan kamera
                  </button>
                )}
                {menyala && (
                  <>
                    {laciFilter}
                    <Alat
                      ikon={SwitchCamera}
                      nama="Balik"
                      aria-label="Balik kamera depan atau belakang"
                      disabled={memotret}
                      onClick={() => setDepan(!depan)}
                    />
                  </>
                )}
              </div>
            )}
          </div>
        )}

        <AnimatePresence>
          {laci && (
            <motion.div
              key={laci}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute inset-x-0 bottom-0 z-10 rounded-t-3xl bg-white px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] text-tinta"
            >
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  {laci === "template" ? "Pilih template" : "Pilih filter"}
                </h2>
                <button
                  type="button"
                  onClick={() => setLaci("")}
                  className="min-h-11 cursor-pointer rounded-full bg-tinta px-5 font-bold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ceri"
                >
                  Pakai
                </button>
              </div>
              {laci === "template" ? (
                <PilihTampilan
                  semua={semua}
                  dipilih={desain.id}
                  pasangan={pasangan}
                  onPilih={setId}
                  sebaris
                />
              ) : (
                <div
                  role="group"
                  aria-label="Filter"
                  className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
                >
                  {SARINGAN.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={s.id === saringan}
                      onClick={() => setSaringan(s.id)}
                      className="shrink-0 cursor-pointer text-center text-sm font-semibold focus-visible:outline-3 focus-visible:outline-ceri"
                    >
                      <span
                        className={`mb-1 block size-18 rounded-2xl bg-[url(/foto/ketawa.webp)] bg-size-[260%] bg-[position:47%_18%] ${s.id === saringan ? "ring-3 ring-ceri ring-inset" : ""}`}
                        style={{ filter: cssSaringan(s.id) }}
                      />
                      {s.nama}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// Strip aslinya selebar 310px, jadi dikecilkan atau dibesarkan utuh supaya
// hurufnya tetap sebanding
function Pas({ children }) {
  return (
    <div className="@container size-full overflow-clip">
      <div
        className="w-[310px] origin-top-left"
        style={{ transform: "scale(tan(atan2(100cqw, 310px)))" }}
      >
        {children}
      </div>
    </div>
  );
}
