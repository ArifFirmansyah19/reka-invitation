"use client";

import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  MessageCircleQuestion,
  Search,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AnimatePresence, animate, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useKatalog } from "@/components/Katalog";
import Sampul from "@/components/landing/Sampul";
import { FOKUS, TAUTAN, TOMBOL_KECIL } from "@/components/landing/gaya";
import { useKata } from "@/lib/bahasa";
import { isiBantuan } from "@/lib/bantuan";
import { tanyaInggris } from "@/lib/bantuanInggris";
import { jawab } from "@/lib/oyen/jawab";
import { titipSesi } from "@/lib/oyen/sesi";
import { buatKarakter } from "@/lib/oyen/karakter";
import { BENTUK_MULUT, buatSuara } from "@/lib/oyen/suara";
import { bagiUcapan, buatBicara, uraiKata } from "@/lib/oyen/bicara";
import { TANGGAL_CONTOH } from "@/lib/tanggal";
import { langkahTutor } from "./langkahTutor";

const BAR = 60; // tinggi bilah di atas
const HALUS = [0.45, 0, 0.2, 1];
const { abs, max, min, sin, cos, PI } = Math;
const lompat = (y) => window.scrollTo({ top: y, behavior: "instant" });
const hemat = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Penyimpanan browser bisa ditolak, pilihannya cukup kembali ke awal
const ingat = (kunci, nilai) => {
  try {
    if (nilai === undefined) return localStorage.getItem(kunci);
    localStorage.setItem(kunci, nilai);
  } catch {}
  return null;
};

// Tiga adegan penutup yang bergiliran
const ADEGAN = ["anjing", "lebah", "kupu"];
const adeganBerikut = () => {
  const n = (Number(ingat("reka-oyen-adegan")) || 0) % ADEGAN.length;
  ingat("reka-oyen-adegan", String(n + 1));
  return ADEGAN[n];
};

// Gabungan kotak semua sasaran yang terlihat, dalam koordinat layar
function kotakSasaran(sasaran) {
  const kotak = (sasaran ?? [])
    .flatMap((s) => [...document.querySelectorAll(s)])
    .map((e) => e.getBoundingClientRect())
    .filter((k) => k.width > 4 && k.height > 4);
  if (!kotak.length) return null;
  const kiri = min(...kotak.map((k) => k.left));
  const atas = min(...kotak.map((k) => k.top));
  return {
    kiri,
    atas,
    lebar: max(...kotak.map((k) => k.right)) - kiri,
    tinggi: max(...kotak.map((k) => k.bottom)) - atas,
  };
}

// Kepulan debu saat Oyen mendarat atau berlari
const Debu = () => (
  <span aria-hidden="true" className="absolute inset-x-0 bottom-2">
    {[-1, 1].flatMap((s) =>
      [0, 1, 2].map((i) => (
        <motion.span
          key={`${s}${i}`}
          className="absolute bottom-0 left-1/2 size-5 rounded-full bg-white/90"
          initial={{ x: "-50%", scale: 0.3, opacity: 1 }}
          animate={{
            x: s * (38 + i * 24),
            y: -8 - i * 7,
            scale: 1.5 - i * 0.3,
            opacity: 0,
          }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        />
      )),
    )}
  </span>
);

// Seruan dan hati kecil yang melayang dari kepala Oyen
const Seruan = ({ isi, x, kiri, atas, onHabis }) => (
  <motion.span
    aria-hidden="true"
    className="pointer-events-none absolute z-10 text-2xl font-extrabold whitespace-nowrap text-white [text-shadow:0_2px_0_#b80f3a,0_0_10px_rgb(31_27_29/0.5)] md:text-3xl"
    style={{ left: kiri, top: atas }}
    initial={{ opacity: 0, x: "-50%", y: 14, scale: 0.4 }}
    animate={{ opacity: [0, 1, 1, 0], y: -78, scale: 1, rotate: x / 5 }}
    transition={{ duration: 1.25, ease: "easeOut" }}
    onAnimationComplete={onHabis}
  >
    {isi}
  </motion.span>
);

// Awan kecil tempat Oyen berdiri saat tidak di lantai
const Awan = ({ ada }) => (
  <span
    aria-hidden="true"
    className={`absolute inset-x-[6%] bottom-[-3%] h-[17%] transition-[opacity,scale] duration-300 ${ada ? "" : "scale-50 opacity-0"}`}
  >
    {[
      [0, 34, 34],
      [18, 6, 46],
      [44, 0, 52],
      [68, 30, 34],
      [10, 44, 78],
    ].map(([kiri, atas, lebar], i) => (
      <i
        key={i}
        className="absolute rounded-full bg-radial-[at_40%_22%] from-white from-45% to-[#dfe6f5]"
        style={{
          left: `${kiri}%`,
          top: `${atas}%`,
          width: `${lebar}%`,
          height: i === 4 ? "56%" : undefined,
          aspectRatio: i === 4 ? undefined : 1.5,
        }}
      />
    ))}
  </span>
);

const Titik = () => (
  <span aria-hidden="true" className="flex h-7 items-center gap-2 px-1">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="size-2.5 rounded-full bg-ceri"
        animate={{ y: [0, -7, 0], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
      />
    ))}
  </span>
);

// Mode tutor: Oyen jatuh dari atas, memegang kendali halaman depan, menjawab
// pertanyaan, lalu pamit. onPeraga mengisi nama contoh tanpa menyentuh draf
// pengunjung, onTema(n) memakai tema ke-n, dan onSelesai memulihkan semuanya.
// lanjutan: { ke } kalau pengunjung baru kembali dari halaman yang dibuka Oyen.
export default function Tutor({
  lanjutan,
  onPeraga,
  onTema,
  onSelesai,
  onChat,
}) {
  const kata = useKata();
  const katalog = useKatalog();
  const [langkah] = useState(() => langkahTutor(kata));
  const bahan = useMemo(
    () => ({
      kata,
      katalog,
      bantuan: kata.en
        ? tanyaInggris(katalog.paket)
        : isiBantuan(katalog).flatMap((k) => k.isi),
    }),
    [kata, katalog],
  );
  // -1: baru jatuh. Sebanyak langkah: pamit.
  const [ke, setKe] = useState(-1);
  // null: sedang tur. Selain itu tahapnya: isi, pikir, atau jawab.
  const [tanya, setTanya] = useState(() =>
    lanjutan
      ? {
          tahap: "jawab",
          hasil: {
            id: "kembali",
            pose: "lambai",
            teks: kata(
              "Hai, kamu kembali! Oyen masih di sini. Mau tanya lagi atau lanjut tur?",
              "Welcome back! I'm still here. Ask me more, or continue the tour?",
            ),
          },
        }
      : null,
  );
  // Jawaban lengkap yang sedang dibuka di gelembungnya
  const [baca, setBaca] = useState(null);
  const [daftar, setDaftar] = useState(false);
  const [ketikan, setKetikan] = useState("");
  const [tampil, setTampil] = useState(false);
  const [debu, setDebu] = useState(0);
  const [gambar, setGambar] = useState(false);
  const [lain, setLain] = useState(null);
  const [seruan, setSeruan] = useState([]);
  const [bisu, setBisu] = useState(() => ingat("reka-oyen-bisu") === "ya");
  const [arahGelembung, setArahGelembung] = useState("tengah");
  const [melayang, setMelayang] = useState(false);
  const tempat = useRef(["tengah"]);
  const layar = useRef(null);
  const kanvas = useRef(null);
  const badan = useRef(null);
  const sorot = useRef(null);
  const lainEl = useRef(null);
  const tokohLain = useRef(null);
  const kucing = useRef(null);
  const suara = useRef(null);
  const bicara = useRef(null);
  const letak = useRef({ x: 0, y: 0 });
  const kotak = useRef(null);
  const lanjut = useRef(null);
  const kolom = useRef(null);
  const terucap = useRef(null);
  const lewati = useRef(false);
  const topik = useRef(null);
  const awal = useRef(lanjutan);
  const colekan = useRef({ n: 0, waktu: 0, lalu: "" });

  const kini = langkah[ke];
  const pamit = ke === langkah.length;
  const teks = pamit
    ? kata(
        "Terima kasih sudah ditemani Oyen. Sampai jumpa, meong!",
        "Thanks for letting me tag along. See you, meow!",
      )
    : tanya?.tahap === "isi"
      ? kata(
          "Mau cari apa? Ketik saja, Oyen bantu carikan.",
          "Looking for something? Type it and I'll find it.",
        )
      : tanya?.tahap === "pikir"
        ? ""
        : (tanya?.hasil?.teks ?? kini?.teks ?? "");

  const taruh = useCallback((x, y = 0) => {
    letak.current = { x, y };
    if (badan.current)
      badan.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }, []);
  const seru = useCallback((isi, x = 0) => {
    const k = badan.current?.getBoundingClientRect();
    if (!k) return;
    // Teriakan panjang digeser ke dalam supaya tidak terpotong tepi layar
    const l = window.innerWidth;
    const setengah = isi.length * (l < 768 ? 7 : 9) + 12;
    const kiri = max(setengah, min(l - setengah, k.left + k.width / 2 + x));
    const atas = k.top + k.height * 0.1;
    setSeruan((lama) => [
      ...lama.slice(-7),
      { id: Math.random(), isi, x, kiri, atas },
    ]);
  }, []);
  // Tulisannya melayang dan diucapkan. Tanpa suara manusia, kucingnya bersuara.
  const berseru = useCallback(
    (isi, cadangan) => {
      seru(isi);
      if (!bicara.current?.seru(isi)) cadangan();
    },
    [seru],
  );
  const xSisi = useCallback((sisi) => {
    const l = window.innerWidth;
    const w = badan.current?.offsetWidth ?? 130;
    const tepi = max(10, min(l * 0.07, (l - 1200) / 2));
    if (sisi === "kiri") return tepi;
    if (sisi === "kanan") return l - w - tepi;
    return l < 640 ? tepi : l / 2 - w - 60;
  }, []);

  // Setinggi apa Oyen naik supaya badannya dan gelembungnya tetap terlihat
  const yTempat = useCallback((atas) => {
    if (!atas) return 0;
    const t = window.innerHeight;
    const badanTinggi = badan.current?.offsetHeight ?? 150;
    const perlu = max(badanTinggi, window.innerWidth < 768 ? 262 : 300);
    return t < 600 ? 0 : -max(0, t - BAR - 16 - perlu);
  }, []);

  // Kucingnya, suaranya, jatuhnya, dan kunci gulir halaman
  useEffect(() => {
    document.documentElement.dataset.tutor = "ya";
    const c = kanvas.current;
    const rapat = min(window.devicePixelRatio || 1, 1.5);
    c.width = Math.round(c.offsetWidth * rapat);
    c.height = Math.round(c.offsetHeight * rapat);
    kucing.current = buatKarakter(c);
    if (!kucing.current) setGambar(true);
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (Audio) {
      // balanced: cadangan bunyinya lebih panjang, jadi tidak patah di HP yang
      // sedang sibuk menggambar
      suara.current = buatSuara(new Audio({ latencyHint: "balanced" }));
      suara.current.bisu(ingat("reka-oyen-bisu") === "ya");
    }
    bicara.current = buatBicara(kata.en);
    bicara.current.bisu(ingat("reka-oyen-bisu") === "ya");
    const diamkan = () => bicara.current?.henti();
    window.addEventListener("pagehide", diamkan);

    const el = layar.current;
    // Deretan pilihan tetap bisa digeser ke samping
    const tahan = (e) => {
      if (!e.target.closest("[data-geser]")) e.preventDefault();
    };
    el.addEventListener("wheel", tahan, { passive: false });
    el.addEventListener("touchmove", tahan, { passive: false });
    const bangun = () => {
      suara.current?.bangun();
      bicara.current?.izin();
    };
    el.addEventListener("pointerdown", bangun);
    const tombol = (e) => {
      if (e.target.tagName === "INPUT") return;
      if (
        ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(
          e.key,
        )
      )
        e.preventDefault();
    };
    window.addEventListener("keydown", tombol);
    // Papan ketik HP menutupi bagian bawah, jadi Oyen naik ke atasnya
    const vv = window.visualViewport;
    const naik = () =>
      el.style.setProperty(
        "--papan",
        `${max(0, window.innerHeight - vv.height - vv.offsetTop)}px`,
      );
    vv?.addEventListener("resize", naik);
    vv?.addEventListener("scroll", naik);

    const x = xSisi("tengah");
    let jam;
    let gerak;
    if (hemat() || awal.current) {
      taruh(x);
      jam = setTimeout(() => setKe(awal.current?.ke ?? 0), 300);
    } else {
      const tinggi = window.innerHeight + 60;
      taruh(x, -tinggi);
      kucing.current?.pose("jatuh");
      jam = setTimeout(() => suara.current?.jatuh(), 350);
      gerak = animate(-tinggi, 0, {
        duration: 0.95,
        delay: 0.35,
        ease: [0.55, 0, 0.9, 0.55],
        onUpdate: (y) => taruh(x, y),
        onComplete: () => {
          kucing.current?.pose("mendarat");
          suara.current?.mendarat();
          setDebu(1);
          navigator.vibrate?.(25);
          jam = setTimeout(() => {
            suara.current?.meong();
            kucing.current?.mulut(0.7, 1);
            jam = setTimeout(() => {
              kucing.current?.mulut(0);
              setKe(0);
            }, 650);
          }, 700);
        },
      });
    }
    return () => {
      delete document.documentElement.dataset.tutor;
      el.removeEventListener("wheel", tahan);
      el.removeEventListener("touchmove", tahan);
      el.removeEventListener("pointerdown", bangun);
      window.removeEventListener("keydown", tombol);
      vv?.removeEventListener("resize", naik);
      vv?.removeEventListener("scroll", naik);
      clearTimeout(jam);
      gerak?.stop();
      kucing.current?.selesai();
      suara.current?.tutup();
      window.removeEventListener("pagehide", diamkan);
      diamkan();
    };
  }, [kata.en, taruh, xSisi]);

  // Pitbul, lebah, atau kupu-kupu di adegan penutup
  useEffect(() => {
    if (!lain) return;
    const c = lainEl.current.querySelector("canvas");
    const rapat = min(window.devicePixelRatio || 1, 1.5);
    c.width = Math.round(c.offsetWidth * rapat);
    c.height = Math.round(c.offsetHeight * rapat);
    const t = buatKarakter(c, lain);
    tokohLain.current = t;
    return () => {
      t?.selesai();
      tokohLain.current = null;
    };
  }, [lain]);

  // Oyen melirik ke kursor, lalu kembali menatap ke depan
  useEffect(() => {
    let jam;
    const lihat = (e) => {
      const k = badan.current?.getBoundingClientRect();
      if (!k) return;
      const batas = (n) => max(-1, min(1, n));
      kucing.current?.lirik(
        batas((e.clientX - k.left - k.width / 2) / 380),
        batas((e.clientY - k.top - k.height * 0.36) / 380),
      );
      clearTimeout(jam);
      jam = setTimeout(() => kucing.current?.lirik(0, 0), 2600);
    };
    window.addEventListener("pointermove", lihat);
    window.addEventListener("pointerdown", lihat);
    return () => {
      clearTimeout(jam);
      window.removeEventListener("pointermove", lihat);
      window.removeEventListener("pointerdown", lihat);
    };
  }, []);

  // Sorotannya mengikuti sasaran tiap bingkai, juga selama halaman bergeser
  const sasaran = tanya ? null : kini?.sasaran;
  useEffect(() => {
    let id;
    const ikut = () => {
      id = requestAnimationFrame(ikut);
      const s = sorot.current;
      if (!s) return;
      const k = kotakSasaran(sasaran);
      if (!k) {
        s.style.opacity = "0";
        kotak.current = null;
        return;
      }
      const jarak = 10;
      const atas = max(BAR + 4, k.atas - jarak);
      const bawah = min(window.innerHeight + 40, k.atas + k.tinggi + jarak);
      const tuju = [
        max(-20, k.kiri - jarak),
        atas,
        min(window.innerWidth + 40, k.lebar + jarak * 2),
        max(30, bawah - atas),
      ];
      const lama = kotak.current;
      kotak.current = lama ? lama.map((n, i) => n + (tuju[i] - n) * 0.2) : tuju;
      const [x, y, w, h] = kotak.current;
      s.style.opacity = "1";
      s.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      s.style.width = `${w}px`;
      s.style.height = `${h}px`;
    };
    id = requestAnimationFrame(ikut);
    return () => cancelAnimationFrame(id);
  }, [sasaran]);

  // Satu adegan: bergeser dan berjalan ke tempatnya, bicara, memperagakan,
  // menjawab pertanyaan, atau pamit
  useEffect(() => {
    if (ke < 0) return;
    let batal = false;
    const pewaktu = new Set();
    const gerakan = [];
    const tunggu = (ms) =>
      new Promise((ok) => {
        const id = setTimeout(() => {
          pewaktu.delete(id);
          if (!batal) ok();
        }, ms);
        pewaktu.add(id);
      });
    const geser = (dari, tuju, detik, ubah, ease = HALUS) => {
      if (abs(tuju - dari) < 0.001) return Promise.resolve();
      gerakan.push(
        animate(dari, tuju, { duration: detik, ease, onUpdate: ubah }),
      );
      return tunggu(detik * 1000);
    };
    const diam = hemat();
    const k = kucing.current;
    const s = suara.current;
    const lamaJalan = (x, laju = 300) => {
      const jauh = abs(x - letak.current.x);
      return jauh < 8 || diam ? 0 : min(2.6, 0.35 + jauh / laju);
    };
    const jalan = async (x, laju = 300) => {
      const dari = letak.current.x;
      if (abs(x - dari) < 8) return;
      if (diam) return taruh(x);
      k?.pose("jalan", x > dari ? 1 : -1);
      await geser(
        dari,
        x,
        lamaJalan(x, laju),
        (n) => taruh(n),
        [0.32, 0.05, 0.62, 0.95],
      );
    };
    // Melompat ke awan, dari awan ke awan, atau turun lagi ke lantai
    const lompatKeTempat = async (x, y) => {
      const { x: dx, y: dy } = letak.current;
      if (abs(y - dy) < 8) return jalan(x);
      if (diam) {
        taruh(x, y);
        return setMelayang(y < 0);
      }
      setMelayang(false);
      k?.pose("lompat", x > dx ? 1 : -1);
      const busur = 60 + abs(x - dx) * 0.12;
      await geser(
        0,
        1,
        0.75 + min(0.5, abs(y - dy) / 1600),
        (n) =>
          taruh(dx + (x - dx) * n, dy + (y - dy) * n - sin(n * PI) * busur),
        [0.4, 0.1, 0.5, 1],
      );
      taruh(x, y);
      setMelayang(y < 0);
      if (y === 0) setDebu((n) => n + 1);
      k?.pose("mendarat");
      s?.mendarat();
      await tunggu(260);
    };
    const gulir = async (atas) => {
      const kk = kotakSasaran(kini.sasaran);
      if (!kk) return;
      // Oyen di atas: bagian yang disorot ditaruh di bawahnya, begitu sebaliknya
      const mulai = atas ? window.innerHeight + yTempat(true) : BAR;
      const ruang = window.innerHeight - mulai - (atas ? 16 : 190);
      const y =
        window.scrollY + kk.atas - mulai - max(14, (ruang - kk.tinggi) / 2);
      const batas = document.documentElement.scrollHeight - window.innerHeight;
      const tuju = max(0, min(batas, y));
      if (diam) return lompat(tuju);
      const jauh = abs(tuju - window.scrollY);
      if (jauh < 2) return;
      await geser(window.scrollY, tuju, min(1.7, 0.6 + jauh / 2600), lompat);
    };
    // Kata muncul saat diucapkan, dan mulutnya mengikuti bunyinya
    const ucap = async () => {
      lewati.current = false;
      const kataan = uraiKata(teks, kata.en);
      const tulis = (n) => {
        const semua = terucap.current?.children ?? [];
        for (let i = 0; i < semua.length; i++)
          semua[i].style.opacity = i < n ? "1" : "0";
      };
      if (diam) {
        setTampil(true);
        await tunggu(60);
        return tulis(kataan.length);
      }
      const buka = (h) => k?.mulut(...(BENTUK_MULUT[h] ?? [0.03]));
      // Tanpa mesin suara: ocehan kucing. senyap dipakai kalau suaranya telat,
      // supaya tidak pernah ada dua suara sekaligus.
      const mengoceh = async (awal, akhir, senyap) => {
        for (let i = awal; i < akhir; i++) {
          tulis(i + 1);
          const huruf = kataan[i].tulis.toLowerCase();
          const suku = huruf.match(/[aiueo\d]/g) ?? [];
          for (let j = 0; j < suku.length; j++) {
            if (lewati.current) return;
            const h = /\d/.test(suku[j]) ? "aiueo"[suku[j] % 5] : suku[j];
            buka(h);
            if (!senyap)
              s?.suku(h, {
                awal: j === 0,
                naik: huruf.endsWith("?") && j === suku.length - 1,
              });
            await tunggu(112);
          }
          buka();
          await tunggu(
            /[.!?]$/.test(huruf) ? 260 : huruf.endsWith(",") ? 150 : 30,
          );
        }
      };
      const berkata = async (awal, akhir) => {
        await bicara.current?.siap;
        await tunggu(bicara.current?.tenang() ?? 0);
        const u = bicara.current?.ucap(kataan.slice(awal, akhir));
        if (!u) {
          setTampil(true);
          await tunggu(80);
          return mengoceh(awal, akhir);
        }
        // Gelembungnya menunggu suaranya siap, paling lama sekejap
        for (let sabar = 0; !u.mulai && !u.habis; sabar += 30) {
          if (sabar > 600) setTampil(true);
          if (lewati.current) return;
          if (sabar > 4000) {
            u.menyerah();
            return mengoceh(awal, akhir, true);
          }
          await tunggu(30);
        }
        setTampil(true);
        if (!u.mulai) return mengoceh(awal, akhir);
        while (!u.habis && !u.macet()) {
          if (lewati.current) return;
          const n = u.kata();
          tulis(awal + n + 1);
          buka(u.bunyi());
          await tunggu(30);
        }
        buka();
        // Suaranya dimatikan di tengah jalan: sisanya tetap terbaca
        tulis(akhir);
      };
      if (tanya) setTampil(true);
      for (const [awal, akhir] of bagiUcapan(kataan)) {
        if (lewati.current) break;
        await berkata(awal, akhir);
      }
      if (lewati.current) bicara.current?.henti();
      tulis(kataan.length);
      k?.mulut(0);
    };

    // Pergi sambil dikejar, atau mengejar
    async function pergi() {
      await lompatKeTempat(letak.current.x, 0);
      k?.gaya(false, false);
      const w = badan.current.offsetWidth;
      const l = window.innerWidth;
      const arah = Math.random() < 0.5 ? 1 : -1;
      const luar = arah > 0 ? l + 40 : -w - 40;
      if (!k || diam) return jalan(luar);
      const jenis = adeganBerikut();
      setLain(jenis);
      await tunggu(140);
      const t = tokohLain.current;
      const el = lainEl.current;
      if (!t || !el) return jalan(luar);
      const lw = el.offsetWidth;
      const tempel = (x, y) => {
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      };
      const lama = max(
        1.15,
        abs(luar - letak.current.x) / (l < 640 ? 300 : 560),
      );
      const awalX = letak.current.x;
      const jejak = async () => {
        for (let i = 0; i < 5; i++) {
          setDebu((n) => n + 1);
          await tunggu((lama * 1000) / 5);
        }
      };

      if (jenis === "anjing") {
        const mulai = arah > 0 ? -lw - 30 : l + 30;
        tempel(mulai, 0);
        t.pose("buru", arah);
        s?.guk();
        k.lirik(-arah, 0);
        await tunggu(420);
        k.pose("kaget");
        s?.kaget();
        seru("!", 0);
        await tunggu(950);
        k.lirik(0, 0);
        k.pose("lari", arah);
        berseru(kata("Waaa! Kabur!", "Aaah! Run!"), () => s?.teriak());
        jejak();
        const kejar = async () => {
          await tunggu(180);
          await geser(
            mulai,
            arah > 0 ? l + lw : -lw * 2,
            lama + 0.75,
            (x) => tempel(x, -abs(sin(x / 38)) * 12),
            [0.35, 0, 0.75, 0.85],
          );
        };
        await Promise.all([
          geser(
            awalX,
            luar,
            lama,
            (x) => taruh(x, -abs(sin(x / 30)) * 10),
            [0.4, 0, 0.7, 0.7],
          ),
          kejar(),
        ]);
        return;
      }

      // Kepala Oyen, dihitung dari kiri bawah layar
      const kepala = () => [
        letak.current.x + w / 2 - lw / 2,
        letak.current.y - w * 0.98 + lw / 2,
      ];
      const dariX = arah > 0 ? -lw - 20 : l + 20;
      const dariY = -window.innerHeight * 0.62;
      const datang = (detik, putaran, jari) =>
        geser(
          0,
          1,
          detik,
          (n) => {
            const [hx, hy] = kepala();
            const m = min(1, n * 1.7);
            const halus = m * m * (3 - 2 * m);
            const a = n * PI * 2 * putaran;
            const x = dariX + (hx + cos(a) * jari * arah * -1 - dariX) * halus;
            const y = dariY + (hy + sin(a * 1.5) * jari * 0.36 - dariY) * halus;
            tempel(x, y + sin(n * 40) * 5);
            t.pose("terbang", -sin(a) * -arah > 0 ? 1 : -1);
            k.lirik(
              max(-1, min(1, (x - hx) / 90)),
              max(-1, min(1, (y - hy) / 90)),
            );
          },
          "linear",
        );

      if (jenis === "lebah") {
        s?.dengung(2.4 + lama + 0.6);
        k.pose("diam");
        const sapa = datang(2.4, 2, w * 0.62);
        await tunggu(1100);
        k.pose("kaget");
        s?.kaget();
        seru("!?", 0);
        await sapa;
        k.lirik(0, 0);
        k.pose("lari", arah);
        t.pose("terbang", arah);
        berseru(kata("Jangan sengat aku!", "Don't sting me!"), () =>
          s?.teriak(),
        );
        jejak();
        await geser(
          awalX,
          luar + arah * lw,
          lama + 0.2,
          (x) => {
            taruh(x, -abs(sin(x / 30)) * 10);
            const [hx, hy] = kepala();
            tempel(hx - arah * w * 0.62, hy + sin(x / 26) * 20);
          },
          [0.4, 0, 0.7, 0.7],
        );
        await tunggu(150);
        return;
      }

      s?.kelip();
      k.pose("diam");
      await datang(2.6, 1, w * 0.5);
      const [hx, hy] = kepala();
      t.pose("hinggap");
      k.pose("manja");
      s?.dengkur();
      seru("♥", -22);
      seru("♥", 24);
      await geser(0, 1, 1.5, (n) =>
        tempel(
          hx - cos(n * PI) * w * 0.42 * -arah,
          hy - w * 0.36 + sin(n * 9) * 6,
        ),
      );
      k.lirik(0, 0);
      k.pose("kejar", arah);
      t.pose("terbang", arah);
      berseru(kata("Tunggu, cantik!", "Wait for me!"), () => s?.aha());
      await geser(
        awalX,
        luar + arah * lw,
        lama * 1.5,
        (x) => {
          taruh(x, -abs(sin(x / 46)) * 40);
          tempel(
            x + w / 2 - lw / 2 + arah * w * 0.6,
            -w * 1.12 + lw / 2 + sin(x / 34) * 30,
          );
        },
        [0.35, 0, 0.75, 0.9],
      );
    }

    async function mainkan() {
      if (pamit) {
        setTampil(false);
        k?.pose("terimakasih");
        await tunggu(300);
        await ucap();
        await tunggu(700);
        setTampil(false);
        await tunggu(150);
        await pergi();
        return onSelesai();
      }
      if (tanya) {
        // Papan ketik butuh tempat, jadi menjawabnya dari lantai
        if (letak.current.y < 0) await lompatKeTempat(letak.current.x, 0);
        if (tanya.tahap === "isi") {
          k?.pose("dengar");
          await ucap();
          return;
        }
        if (tanya.tahap === "pikir") {
          k?.pose("pikir");
          s?.pikir();
          await tunggu(1500);
          const baru = jawab(tanya.isi, bahan, topik.current);
          topik.current = baru.id;
          setTanya({ tahap: "jawab", hasil: baru });
          return;
        }
        const { pose } = tanya.hasil;
        if (["bingung", "lambai", "dengar"].includes(pose)) k?.pose(pose);
        else {
          k?.pose("aha");
          s?.aha();
          if (pose === "manja") seru("♥", 12);
          await tunggu(650);
          k?.pose(pose === "aha" ? "jelaskan" : pose);
        }
        await ucap();
        return;
      }
      setTampil(false);
      // Tempatnya diacak, tapi tidak pernah sama dengan yang barusan
      const lain = kini.tempat.filter((t) => t !== tempat.current.join(" "));
      const [sisi, naik] = (
        lain[Math.floor(Math.random() * lain.length)] ?? kini.tempat[0]
      ).split(" ");
      const atas = Boolean(naik) && yTempat(true) < -40;
      tempat.current = atas ? [sisi, "atas"] : [sisi];
      const gaya = kini.gaya ?? "";
      k?.gaya(gaya.includes("topi"), gaya.includes("kacamata"));
      setArahGelembung(sisi);
      const tujuan = xSisi(sisi);
      const lama = lamaJalan(tujuan) * 1000;
      const sampai = Promise.all([
        gulir(atas),
        lompatKeTempat(tujuan, yTempat(atas)),
      ]);
      let bicaraDulu = false;
      if (bicara.current?.telat() && !diam) {
        // Dipanggil sebelum Oyen sampai, supaya jedanya tidak terasa
        bicaraDulu = true;
        await tunggu(max(0, lama - 800));
        ucap();
      }
      await sampai;
      const arah = sisi === "kanan" ? -1 : 1;
      k?.pose(kini.pose, arah);
      if (!bicaraDulu) ucap();
      await kini.aksi?.({
        tunggu,
        pose: (nama) => k?.pose(nama, arah),
        peraga: onPeraga,
        tema: onTema,
        tekan: (p) => document.querySelector(p)?.click(),
        tombol: (p, key) =>
          document.querySelector(p)?.dispatchEvent(
            new KeyboardEvent("keydown", {
              key,
              bubbles: true,
              cancelable: true,
            }),
          ),
      });
    }
    mainkan();
    return () => {
      batal = true;
      pewaktu.forEach(clearTimeout);
      gerakan.forEach((g) => g.stop());
      bicara.current?.henti();
      k?.mulut(0);
    };
  }, [
    ke,
    kini,
    pamit,
    teks,
    tanya,
    bahan,
    kata,
    langkah,
    onPeraga,
    onTema,
    onSelesai,
    seru,
    berseru,
    taruh,
    xSisi,
    yTempat,
  ]);

  // Fokusnya pindah ke tombol atau kolom yang sedang dibutuhkan
  useEffect(() => {
    if (!tampil) return;
    const tuju = tanya?.tahap === "isi" ? kolom.current : lanjut.current;
    tuju?.focus({ preventScroll: true });
  }, [tampil, tanya, ke]);

  const akhiri = useCallback(() => {
    setTanya(null);
    setKe(langkah.length);
  }, [langkah]);
  useEffect(() => {
    const esc = (e) => {
      if (e.key !== "Escape") return;
      if (daftar) setDaftar(false);
      else if (tanya) setTanya(null);
      else akhiri();
    };
    const ubah = () =>
      taruh(xSisi(tempat.current[0]), letak.current.y < 0 ? yTempat(true) : 0);
    window.addEventListener("keydown", esc);
    window.addEventListener("resize", ubah);
    return () => {
      window.removeEventListener("keydown", esc);
      window.removeEventListener("resize", ubah);
    };
  }, [akhiri, daftar, tanya, taruh, xSisi, yTempat]);

  // Dicolek: reaksinya acak, dan marah kalau keseringan
  const colek = () => {
    if (ke < 0 || lain) return;
    const c = colekan.current;
    const t = Date.now();
    c.n = t - c.waktu < 2600 ? c.n + 1 : 1;
    c.waktu = t;
    const k = kucing.current;
    // Selagi menjelaskan, Oyen cukup bergerak. Suaranya tidak ditumpuk.
    const s = bicara.current?.sibuk() ? null : suara.current;
    navigator.vibrate?.(12);
    const REAKSI = {
      geli: () => {
        k?.sela("geli", 1.15);
        s?.geli();
        seru(kata("Hihi, geli!", "Hehe, that tickles!"), (c.n % 2) * 26 - 13);
      },
      tertawa: () => {
        k?.sela("tertawa", 1.9);
        s?.tertawa();
        seru("Hahaha!", 16);
      },
      manja: () => {
        k?.sela("manja", 1.5);
        s?.dengkur();
        seru("♥", -20);
        seru("♥", 22);
      },
      kaget: () => {
        k?.sela("kaget", 0.9);
        s?.kaget();
        seru(kata("Eh, kaget!", "Whoa!"));
      },
      gaya: () => {
        k?.gaya(true, true);
        k?.sela("gaya", 2.2);
        s?.aha();
        seru(kata("Keren, kan?", "Cool, right?"));
      },
      marah: () => {
        k?.sela("marah", 2.1);
        s?.geram();
        seru(kata("Grrr! Sudah, dong!", "Grrr! Enough!"));
      },
    };
    const pilihan = ["geli", "tertawa", "manja", "kaget", "gaya"].filter(
      (r) => r !== c.lalu,
    );
    c.lalu =
      c.n > 1 && c.n % 4 === 0
        ? "marah"
        : pilihan[Math.floor(Math.random() * pilihan.length)];
    REAKSI[c.lalu]();
  };
  // Lompat ke langkah mana pun, tidak harus berurutan
  const lompatKe = (i) => {
    setDaftar(false);
    setBaca(null);
    setTanya(null);
    setKe(i);
  };
  const kirim = (isi) => {
    if (!isi.trim()) return kolom.current?.focus();
    setKetikan("");
    setBaca(null);
    setTanya({ tahap: "pikir", isi });
  };
  // Dititipkan sebelum pindah halaman, supaya sesinya lanjut saat kembali
  const titip = () => titipSesi({ ke: min(ke, langkah.length - 1) });
  const gantiBisu = () => {
    ingat("reka-oyen-bisu", bisu ? "tidak" : "ya");
    suara.current?.bisu(!bisu);
    bicara.current?.bisu(!bisu);
    setBisu(!bisu);
  };

  const terakhir = ke === langkah.length - 1;
  const kanan = arahGelembung === "kanan";
  const hasil = tanya?.hasil;
  const maju = max(0, min(ke + 1, langkah.length));
  return (
    <motion.div
      ref={layar}
      role="dialog"
      aria-label={kata("Mode tutor", "Guided tour")}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[60] touch-none overflow-hidden text-tinta select-none"
    >
      {/* Di luar sorotan halamannya digelapkan. Tanpa sasaran, gelap semuanya. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-tinta/55 transition-opacity duration-300 ${sasaran ? "opacity-0" : "opacity-100"}`}
      />
      <div
        ref={sorot}
        aria-hidden="true"
        className="absolute top-0 left-0 rounded-2xl opacity-0 shadow-[0_0_0_3px_#ffc83f,0_0_0_200vmax_rgb(31_27_29/0.55)]"
      />

      <div className="absolute inset-x-0 top-0 z-10 flex h-[60px] items-center gap-3 bg-white px-4 shadow-[0_2px_14px_rgb(31_27_29/0.2)] md:gap-4 md:px-6">
        {/* HP: satu tombol yang membuka daftar langkah */}
        <button
          type="button"
          onClick={() => setDaftar(!daftar)}
          disabled={ke < 0 || pamit}
          aria-expanded={daftar}
          aria-label={`${kata("Pilih langkah", "Pick a step")}, ${max(1, maju)}/${langkah.length}`}
          aria-controls="langkah-tutor"
          className={`mr-auto min-w-0 disabled:opacity-60 max-[379px]:px-3! lg:hidden ${TAUTAN} ${FOKUS}`}
        >
          <span className="whitespace-nowrap">
            <span className="max-[359px]:hidden">
              {kata("Langkah", "Step")}{" "}
            </span>
            {max(1, maju)}/{langkah.length}
          </span>
          <ChevronDown
            aria-hidden="true"
            size={18}
            className={`shrink-0 transition-transform duration-200 ${daftar ? "rotate-180" : ""}`}
          />
        </button>
        {/* Laptop: semua angkanya langsung terlihat */}
        <span className="font-bold whitespace-nowrap max-lg:hidden">
          {kata("Mode tutor", "Guided tour")}
        </span>
        <ol className="mx-auto flex items-center gap-1.5 max-lg:hidden xl:gap-2.5">
          {langkah.map((l, i) => (
            <li key={l.id}>
              <button
                type="button"
                onClick={() => lompatKe(i)}
                disabled={ke < 0 || pamit}
                title={l.nama}
                aria-label={`${i + 1}. ${l.nama}`}
                aria-current={i === ke ? "step" : undefined}
                className={`grid size-9 cursor-pointer place-items-center rounded-full text-[15px] font-bold transition-colors disabled:cursor-default ${
                  i === ke
                    ? "bg-ceri text-white"
                    : "bg-tinta/8 hover:bg-tinta hover:text-white"
                } ${FOKUS}`}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={gantiBisu}
          aria-pressed={bisu}
          aria-label={
            bisu
              ? kata("Nyalakan suara Oyen", "Unmute Oyen")
              : kata("Matikan suara Oyen", "Mute Oyen")
          }
          className={`px-3! ${TAUTAN} ${FOKUS}`}
        >
          {bisu ? (
            <VolumeX aria-hidden="true" size={20} />
          ) : (
            <Volume2 aria-hidden="true" size={20} />
          )}
        </button>
        <button
          type="button"
          onClick={akhiri}
          disabled={pamit}
          className={`disabled:opacity-50 ${TAUTAN} ${FOKUS}`}
        >
          <X aria-hidden="true" size={18} />
          <span className="max-sm:hidden">
            {kata("Akhiri sesi tutor", "End the tour")}
          </span>
          <span className="sm:hidden">{kata("Akhiri", "End")}</span>
        </button>
      </div>

      <AnimatePresence>
        {daftar && (
          <motion.div
            id="langkah-tutor"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute inset-x-3 top-[68px] z-20 rounded-2xl bg-white p-2 shadow-[0_18px_44px_-10px_rgb(31_27_29/0.6)] sm:right-auto sm:w-88 lg:hidden"
          >
            <ol
              data-geser
              className="max-h-[calc(100dvh-7rem)] touch-pan-y overflow-y-auto overscroll-contain"
            >
              {langkah.map((l, i) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => lompatKe(i)}
                    aria-current={i === ke ? "step" : undefined}
                    className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 text-left font-semibold ${i === ke ? "bg-ceri-muda text-ceri" : "hover:bg-tinta/5"} ${FOKUS}`}
                  >
                    <span
                      className={`grid size-7.5 shrink-0 place-items-center rounded-full text-sm font-bold ${i === ke ? "bg-ceri text-white" : "bg-tinta/8"}`}
                    >
                      {i + 1}
                    </span>
                    {l.nama}
                  </button>
                </li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>

      {lain && (
        <div
          key={lain}
          ref={lainEl}
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-0 left-0 will-change-transform ${lain === "anjing" ? "w-37 md:w-62" : "w-17 md:w-26"}`}
          style={{ transform: "translate3d(0, -300vh, 0)" }}
        >
          <canvas
            className={`block w-full ${lain === "anjing" ? "aspect-[1/1.15]" : "aspect-square"}`}
          />
        </div>
      )}

      <div
        ref={badan}
        className="absolute bottom-(--papan,0px) left-0 w-33 transition-[bottom] max-[379px]:w-27 duration-200 will-change-transform md:w-56"
        style={{ transform: "translate3d(0, -200vh, 0)" }}
      >
        <Awan ada={melayang} />
        {!melayang && (
          <span
            aria-hidden="true"
            className="absolute inset-x-[24%] bottom-[5%] h-[6%] rounded-[50%] bg-black/30 blur-[5px]"
          />
        )}
        <button
          type="button"
          onClick={colek}
          aria-label={kata("Colek Oyen", "Poke Oyen")}
          className="relative block w-full cursor-pointer rounded-[40%] outline-none focus-visible:ring-3 focus-visible:ring-kuning"
        >
          {gambar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/tutor/oyen.webp" alt="" className="w-full" />
          ) : (
            <canvas ref={kanvas} className="block aspect-[1/1.15] w-full" />
          )}
        </button>
        {debu > 0 && <Debu key={debu} />}
        <AnimatePresence mode="wait">
          {tampil && (
            <motion.div
              key={ke}
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: 0.92,
                transition: { duration: 0.12 },
              }}
              transition={{ type: "spring", stiffness: 340, damping: 24 }}
              className={`absolute bottom-5 flex w-[calc(100vw-9.75rem)] max-w-88 flex-col max-[379px]:w-[calc(100vw-7.75rem)] max-[379px]:p-3 rounded-2xl bg-white p-3.5 text-[15px] leading-snug shadow-[0_14px_36px_-10px_rgb(31_27_29/0.55)] md:bottom-16 md:p-5 md:text-lg md:leading-snug ${
                kanan
                  ? "right-full origin-bottom-right max-md:-mr-2"
                  : "left-full origin-bottom-left max-md:-ml-2"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute bottom-12 size-4 rotate-45 bg-white ${kanan ? "-right-1.5" : "-left-1.5"}`}
              />
              {tanya?.tahap === "pikir" ? (
                <>
                  <Titik />
                  <span role="status" className="sr-only">
                    {kata("Oyen sedang berpikir", "Oyen is thinking")}
                  </span>
                </>
              ) : (
                // Tulisan yang belum diucapkan menahan ukuran gelembungnya.
                // Ditekan: langsung tampil semua.
                <p
                  key={teks}
                  className="relative"
                  onClick={() => {
                    lewati.current = true;
                  }}
                >
                  <span className="sr-only" aria-live="polite">
                    {teks}
                  </span>
                  <span ref={terucap} aria-hidden="true">
                    {teks.split(" ").map((x, i) => (
                      <span
                        key={i}
                        className="opacity-0 transition-opacity duration-200 ease-out"
                      >
                        {x}{" "}
                      </span>
                    ))}
                  </span>
                </p>
              )}

              {tanya?.tahap === "isi" && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    kirim(ketikan);
                  }}
                  className="mt-3"
                >
                  <div className="flex gap-2">
                    <input
                      ref={kolom}
                      value={ketikan}
                      onChange={(e) => setKetikan(e.target.value)}
                      maxLength={80}
                      enterKeyHint="search"
                      autoComplete="off"
                      aria-label={kata("Pertanyaanmu", "Your question")}
                      placeholder={kata("Misalnya: jawa", "E.g. flowers")}
                      className={`min-h-11 w-full min-w-0 flex-1 rounded-xl border-[1.5px] border-tepi px-3 text-base select-text placeholder:text-redup ${FOKUS}`}
                    />
                    <button
                      type="submit"
                      aria-label={kata("Cari", "Search")}
                      className={`min-h-11! px-3! ${TOMBOL_KECIL} ${FOKUS}`}
                    >
                      <Search aria-hidden="true" size={19} />
                    </button>
                  </div>
                  <div
                    data-geser
                    className="mt-2 -mr-3.5 flex touch-pan-x [scrollbar-width:none] gap-1.5 overflow-x-auto pr-3.5 md:mr-0 md:flex-wrap md:pr-0"
                  >
                    {[
                      kata("Tema bunga", "Flowers"),
                      kata("Harga", "Price"),
                      kata("Cara bayar", "How to order"),
                    ].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => kirim(c)}
                        className={`min-h-9 shrink-0 cursor-pointer rounded-full bg-ceri-muda px-3 text-sm font-semibold text-ceri ${FOKUS}`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setTanya(null)}
                    className={`mt-2 w-full whitespace-nowrap ${TAUTAN} ${FOKUS}`}
                  >
                    {kata("Kembali ke tur", "Back to the tour")}
                  </button>
                </form>
              )}

              {hasil && baca && (
                <div className="mt-3">
                  <div
                    data-geser
                    tabIndex={0}
                    className={`max-h-[38dvh] touch-pan-y overflow-y-auto overscroll-contain rounded-xl bg-tinta/5 p-3 select-text ${FOKUS}`}
                  >
                    <p className="font-bold">{baca.judul}</p>
                    {baca.isi.map((b, i) =>
                      Array.isArray(b) ? (
                        <ol
                          key={i}
                          className="mt-2 list-decimal space-y-1.5 pl-5"
                        >
                          {b.map((l) => (
                            <li key={l}>{l}</li>
                          ))}
                        </ol>
                      ) : (
                        <p key={i} className="mt-2">
                          {b}
                        </p>
                      ),
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setBaca(null)}
                    className={`mt-2 w-full ${TAUTAN} ${FOKUS}`}
                  >
                    {kata("Tutup", "Close")}
                  </button>
                </div>
              )}
              {hasil && !baca && (
                <>
                  {hasil.tema?.length > 0 && (
                    <ul className="mt-3 grid grid-cols-3 gap-2">
                      {hasil.tema.map((t) => (
                        <li key={t.id}>
                          <Link
                            href={`/tema/${t.id}`}
                            onClick={titip}
                            className={`block text-center ${FOKUS}`}
                          >
                            <span
                              aria-hidden="true"
                              className="block overflow-hidden rounded-lg"
                            >
                              <Sampul
                                tema={t}
                                wanita="Naya"
                                pria="Raka"
                                tanggal={TANGGAL_CONTOH}
                              />
                            </span>
                            <span className="mt-1 block truncate text-xs font-bold md:text-sm">
                              {t.nama}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2 empty:hidden">
                    {hasil.tombol?.map((t) =>
                      t.href ? (
                        <Link
                          key={t.label}
                          href={t.href}
                          onClick={titip}
                          className={`flex-1 whitespace-nowrap ${TAUTAN} ${FOKUS}`}
                        >
                          {t.label}
                        </Link>
                      ) : (
                        <button
                          key={t.label}
                          type="button"
                          onClick={() => {
                            if (t.penuh) return setBaca(t.penuh);
                            setTanya(null);
                            setKe(langkah.findIndex((x) => x.id === t.langkah));
                          }}
                          className={`flex-1 whitespace-nowrap ${TAUTAN} ${FOKUS}`}
                        >
                          {t.label}
                        </button>
                      ),
                    )}
                    {hasil.chat && (
                      <button
                        type="button"
                        onClick={onChat}
                        className={`flex-1 ${TAUTAN} ${FOKUS}`}
                      >
                        {kata("Chat admin", "Chat with us")}
                      </button>
                    )}
                  </div>
                  {hasil.usul?.length > 0 && (
                    <div
                      data-geser
                      className="mt-2 -mr-3.5 flex touch-pan-x [scrollbar-width:none] gap-1.5 overflow-x-auto pr-3.5 md:mr-0 md:flex-wrap md:pr-0"
                    >
                      {hasil.usul.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => kirim(c)}
                          className={`min-h-9 shrink-0 cursor-pointer rounded-full bg-ceri-muda px-3 text-sm font-semibold text-ceri ${FOKUS}`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTanya(null)}
                      className={`flex-1 px-2! whitespace-nowrap ${TAUTAN} ${FOKUS}`}
                    >
                      {kata("Lanjut tur", "Tour")}
                    </button>
                    <button
                      ref={lanjut}
                      type="button"
                      onClick={() => setTanya({ tahap: "isi" })}
                      className={`min-h-11! flex-1 px-2! whitespace-nowrap ${TOMBOL_KECIL} ${FOKUS}`}
                    >
                      {kata("Tanya lagi", "Ask more")}
                    </button>
                  </div>
                </>
              )}

              {!pamit && !tanya && (
                <div className="mt-3 flex items-center gap-2">
                  {ke > 0 && (
                    <button
                      type="button"
                      onClick={() => setKe(ke - 1)}
                      aria-label={kata("Sebelumnya", "Back")}
                      className={`px-3! ${TAUTAN} ${FOKUS}`}
                    >
                      <ArrowLeft aria-hidden="true" size={19} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTanya({ tahap: "isi" })}
                    aria-label={kata("Tanya Oyen", "Ask Oyen")}
                    className={`px-3! ${TAUTAN} ${FOKUS}`}
                  >
                    <MessageCircleQuestion aria-hidden="true" size={20} />
                    <span className="max-md:hidden">
                      {kata("Tanya", "Ask")}
                    </span>
                  </button>
                  <button
                    ref={lanjut}
                    type="button"
                    onClick={() => setKe(ke + 1)}
                    className={`min-h-11! flex-1 px-3! whitespace-nowrap max-[379px]:px-1! ${TOMBOL_KECIL} ${FOKUS}`}
                  >
                    {terakhir
                      ? kata("Selesai", "Finish")
                      : ke === 0
                        ? kata("Ayo mulai", "Let's go")
                        : kata("Lanjut", "Next")}
                    {!terakhir && (
                      <ArrowRight
                        aria-hidden="true"
                        size={19}
                        className="max-[379px]:hidden"
                      />
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {seruan.map((p) => (
        <Seruan
          key={p.id}
          isi={p.isi}
          x={p.x}
          kiri={p.kiri}
          atas={p.atas}
          onHabis={() => setSeruan((lama) => lama.filter((x) => x.id !== p.id))}
        />
      ))}
    </motion.div>
  );
}
