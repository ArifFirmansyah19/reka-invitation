"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { kutipanBawaan } from "@/lib/susun";
import { uraiTanggal } from "@/lib/tanggal";
import {
  Instagram,
  kelompokAcara,
  tautanKalender,
  tautanPeta,
  useSisaWaktu,
} from "./Bagian";
import GaleriSeulanga from "./GaleriSeulanga";
import LoveGift from "./HadiahSeulanga";
import { potongan } from "./Penuh";
import {
  AjakFoto,
  Bilah,
  Buku,
  Kisah,
  Siaran,
  Taman,
  Undang,
  WarnaBusana,
  muncul,
} from "./BagianSeulanga";
import Rumoh, { Bingkai, Luruh, NamaCahaya, Sudut } from "./Rumoh";
import GambarTema from "./GambarTema";
import gaya from "./Rumoh.module.css";
import TombolBuka from "./TombolBuka";
import Susun from "./Susun";
import { adaKutipan, pakaiArab, pakaiArti } from "./AyatArab";
import NamaLengkap from "./NamaLengkap";

// Lama adegan masuk lewat pintu rumah, dalam detik
const MASUK = 3.08;

// Sampul satu layar penuh. Setelah tombolnya ditekan, tamu masuk lewat pintu
// Rumoh Aceh, lalu sampulnya hilang sendiri.
export function SampulSeulanga({ data, tamu, terbuka, onBuka }) {
  const ref = useRef(null);
  const [siap, setSiap] = useState(false);
  const [selesai, setSelesai] = useState(false);
  const { wanita, pria } = data;

  // Gerakannya baru mulai setelah gambar dan hurufnya ada, paling lama 4 detik
  useEffect(() => {
    let jalan = true;
    const mulai = () => jalan && setSiap(true);
    const layar = ref.current;
    const nama = layar.querySelector(`.${gaya.nama}`);
    Promise.allSettled([
      document.fonts.load(
        `40px ${getComputedStyle(nama).fontFamily}`,
        nama.textContent,
      ),
      ...[...layar.querySelectorAll("img")].map((g) => g.decode()),
    ]).then(mulai);
    const batas = setTimeout(mulai, 4000);
    return () => {
      jalan = false;
      clearTimeout(batas);
    };
  }, []);

  useEffect(() => {
    if (!terbuka) return;
    const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const jeda = setTimeout(
      () => setSelesai(true),
      diam ? 0 : (MASUK + 1.3) * 1000,
    );
    return () => clearTimeout(jeda);
  }, [terbuka]);

  if (selesai) return null;
  return (
    <div className="absolute inset-x-0 top-0 z-30 h-dvh overflow-clip">
      <Rumoh
        ref={ref}
        tahap={terbuka ? "buka" : siap ? "masuk" : "tunggu"}
        key={siap ? "siap" : "tunggu"}
      >
        <p
          className={`${gaya.judul} ${gaya.muncul}`}
          style={{ "--awal": "1.1s" }}
        >
          THE WEDDING OF
        </p>
        <NamaCahaya a={wanita.panggilan} b={pria.panggilan} mulai={1.5} />
        {/* Tulisannya selesai dulu, tombolnya muncul paling akhir */}
        <p
          aria-label={uraiTanggal(data.tanggal).panjang}
          className={`${gaya.tanggal} ${gaya.angka} ${gaya.muncul}`}
          style={{ "--awal": "3.4s" }}
        >
          {uraiTanggal(data.tanggal).titik}
        </p>
        <p
          className={`mx-auto mt-[2.8cqh] max-w-[80cqw] text-[color:var(--w-f3e6cb,#F3E6CB)] ${gaya.muncul}`}
          style={{ "--awal": "3.9s" }}
        >
          <span className="block text-[15px] leading-tight">Kepada Yth.</span>
          <span className="mt-1 line-clamp-2 font-[family-name:var(--font-garamond)] text-[22px] leading-[1.15] font-semibold text-balance text-[color:var(--w-f6e3b4,#F6E3B4)]">
            {tamu}
          </span>
        </p>
        <div className={gaya.muncul} style={{ "--awal": "4.7s" }}>
          <TombolBuka
            onClick={onBuka}
            disabled={terbuka}
            className={`mt-[2.4cqh] bg-[color:var(--w-1f120c,#1F120C)]/70 text-[color:var(--w-f6e3b4,#F6E3B4)] ${FOKUS_TERANG}`}
          />
        </div>
      </Rumoh>
    </div>
  );
}

// Tulisan Arabnya jangan diubah tanpa mencocokkannya lagi dengan mushaf
const BASMALAH = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
const dariQuran = (sumber) => /^(qs|q\.\s?s|surah|surat)\b/i.test(sumber ?? "");

// Lama mengetik satu huruf, dalam detik
const ARAB = 0.016;
const LATIN = 0.006;
// Tulisan sepanjang apa pun selesai paling lama segini, dalam detik
const PALING_LAMA = 2.4;
// Tanda baca yang berdiri sendiri tetap dihitung satu huruf
const hurufArab = (kata) => Math.max(1, kata.replace(/\p{M}/gu, "").length);
const pecah = (teks) => teks.trim().split(/\s+/);
const jumlahArab = (kata) => kata.reduce((n, k) => n + hurufArab(k), 0);
const lajuArab = (teks) =>
  Math.min(ARAB, PALING_LAMA / jumlahArab(pecah(teks)));
const lamaArab = (teks) => jumlahArab(pecah(teks)) * lajuArab(teks);

// Huruf Arab saling menyambung, jadi katanya tidak dipecah: tiap kata dibuka
// dari kanan, selangkah untuk tiap hurufnya.
function KetikArab({ teks, mulai }) {
  const kata = pecah(teks);
  const laju = lajuArab(teks);
  return kata.map((k, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span
        className={gaya.kataarab}
        style={{
          "--awal": `${(mulai + jumlahArab(kata.slice(0, i)) * laju).toFixed(2)}s`,
          "--lama": `${(hurufArab(k) * laju).toFixed(2)}s`,
          "--langkah": hurufArab(k),
        }}
      >
        {k}
      </span>
    </Fragment>
  ));
}

function Ketik({ teks, mulai }) {
  const kata = pecah(teks);
  return (
    <>
      <span className="sr-only">{teks}</span>
      <span aria-hidden="true">
        {kata.map((k, i) => {
          const sudah = kata.slice(0, i).join(" ").length + (i > 0);
          return (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className={k.length > 24 ? "" : "whitespace-nowrap"}>
                {[...k].map((h, j) => (
                  <span
                    key={j}
                    className={gaya.huruflatin}
                    style={{
                      "--awal": `${(mulai + (sudah + j) * LATIN).toFixed(2)}s`,
                    }}
                  >
                    {h}
                  </span>
                ))}
              </span>
            </Fragment>
          );
        })}
      </span>
    </>
  );
}

// Satu tempat untuk kutipan apa pun: ayat, hadis, kitab lain, atau kalimat
// sendiri. Yang diketik hanya bagian yang dipilih: Arabnya, artinya, atau
// keduanya. Basmalah hanya mendampingi ayat Al-Qur'an yang ditulis Arab.
function Kutipan({ k }) {
  const ref = useRef(null);
  const terlihat = useInView(ref, { once: true, amount: 0.25 });
  const [utuh, setUtuh] = useState(false);
  const arab = pakaiArab(k) ? k.arab : "";
  const arti = pakaiArti(k) ? k.teks : "";
  const basmalah = Boolean(arab) && dariQuran(k.sumber);
  const mulaiArab = basmalah ? lamaArab(BASMALAH) + 0.1 : 0;
  // Artinya mulai muncul saat ayatnya baru setengah jalan
  const mulaiArti = mulaiArab + (arab ? lamaArab(arab) / 2 : 0);
  const mulaiSumber = arti
    ? mulaiArti + arti.length * LATIN
    : mulaiArab + lamaArab(arab);
  const habis =
    Math.max(mulaiSumber, arab ? mulaiArab + lamaArab(arab) : 0) +
    (k.sumber?.length ?? 0) * LATIN +
    0.3;

  // Setelah selesai diketik, efeknya dilepas supaya ayatnya pasti tampil utuh
  useEffect(() => {
    if (!terlihat) return;
    const jeda = setTimeout(() => setUtuh(true), habis * 1000);
    return () => clearTimeout(jeda);
  }, [terlihat, habis]);

  return (
    <section
      ref={ref}
      aria-label="Kutipan"
      className={`relative overflow-clip px-6 pt-14 pb-48 text-center ${gaya.hidup}`}
    >
      <Taman />
      <Awan />
      <blockquote
        className={`relative ${utuh ? "" : gaya.ketik} ${terlihat ? "" : gaya.jeda}`}
      >
        {basmalah ? (
          <>
            <p
              lang="ar"
              dir="rtl"
              className={`py-2 text-[31px] leading-[1.9] ${gaya.arab}`}
            >
              <KetikArab teks={BASMALAH} mulai={0} />
            </p>
            <div
              className={`mt-5 mb-7 ${gaya.bilah}`}
              style={{ "--awal": `${mulaiArab - 0.1}s` }}
            >
              <Bilah />
            </div>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/tema/seulanga/bunga.svg"
            alt=""
            className="mx-auto mb-5 w-14"
          />
        )}
        {arab && (
          <p
            lang="ar"
            dir="rtl"
            className={`mx-auto max-w-[19em] text-[25px] leading-[2.15] text-balance ${gaya.arab}`}
          >
            <KetikArab teks={arab} mulai={mulaiArab} />
          </p>
        )}
        {arti && (
          <p
            className={`mx-auto max-w-[34ch] text-balance wrap-anywhere ${arab ? "mt-7" : ""}`}
          >
            <Ketik teks={arti} mulai={mulaiArti} />
          </p>
        )}
        {k.sumber && (
          <footer className="mt-4 font-semibold text-[color:var(--w-e6cb95,#E6CB95)]">
            <Ketik teks={k.sumber} mulai={mulaiSumber} />
          </footer>
        )}
      </blockquote>
    </section>
  );
}

// Awan meucanek, awan beriring khas ukiran Aceh, bergeser pelan
const AWAN =
  "M0 60a30 30 0 0 1 50-18 38 38 0 0 1 68-6 30 30 0 0 1 52 8 34 34 0 0 1 70 16v90H0z";
const IKAL =
  "M22 58c-2-14 16-20 22-9 4 8-6 14-10 8M74 48c-2-20 24-26 31-11 5 11-9 19-14 10M140 54c-1-14 18-18 22-7 3 8-7 13-10 6M192 58c-2-16 20-21 26-9 4 9-8 15-12 7";

function Awan() {
  return (
    <div aria-hidden="true" className={`${gaya.awan} ${gaya.hidup}`}>
      {[0, 1].map((lapis) => (
        <svg key={lapis} viewBox="0 0 960 150" preserveAspectRatio="none">
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${i * 240} 0)`}>
              <path
                d={AWAN}
                fill={
                  lapis ? "var(--w-2a1810,#2A1810)" : "var(--w-38221a,#38221A)"
                }
              />
              <path
                d={IKAL}
                fill="none"
                stroke="var(--w-d8b77c,#D8B77C)"
                strokeOpacity={lapis ? 0.34 : 0.2}
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>
      ))}
    </div>
  );
}

// Angka yang bergulir ke atas setiap berganti
function Angka({ nilai }) {
  return (
    <span className="relative inline-grid justify-items-center overflow-clip">
      <AnimatePresence initial={false}>
        <motion.span
          key={nilai}
          className="col-start-1 row-start-1"
          initial={{ y: "70%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-70%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {String(nilai).padStart(2, "0")}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// Cincinnya menunjukkan sisa waktu sebelum angkanya berganti
function Cincin({ nama, nilai, sisa, besar = false }) {
  const kelopak = "M0-12C-7-20-8-31 0-41C8-31 7-20 0-12Z";
  return (
    <div className={`relative aspect-square ${besar ? "w-52" : "w-full"}`}>
      <svg
        aria-hidden="true"
        viewBox="-50 -50 100 100"
        className="absolute inset-0 size-full overflow-visible"
      >
        <g className={besar ? gaya.putar : gaya.putarbalik}>
          {Array.from({ length: besar ? 12 : 8 }, (_, i) => (
            <path
              key={i}
              d={kelopak}
              transform={`rotate(${(360 / (besar ? 12 : 8)) * i})`}
              fill="var(--w-c9a566,#C9A566)"
              fillOpacity=".07"
              stroke="var(--w-c9a566,#C9A566)"
              strokeOpacity=".28"
              strokeWidth=".5"
            />
          ))}
        </g>
        <circle
          r="46"
          fill="none"
          stroke="var(--w-c9a566,#C9A566)"
          strokeOpacity=".22"
          strokeWidth={besar ? 1 : 1.6}
        />
        <circle
          r="46"
          fill="none"
          stroke="var(--w-e6cb95,#E6CB95)"
          strokeWidth={besar ? 1.4 : 2.4}
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${sisa * 100} 100`}
          transform="rotate(-90)"
          className={gaya.busur}
        />
      </svg>
      {/* eslint-disable @next/next/no-img-element */}
      {besar ? (
        <div aria-hidden="true" className={gaya.karangan}>
          <GambarTema src="/tema/seulanga/karangan-daun.webp" alt="" />
          <GambarTema src="/tema/seulanga/karangan-bunga.webp" alt="" />
        </div>
      ) : (
        <GambarTema
          src="/tema/seulanga/tangkai.webp"
          alt=""
          className={gaya.tangkai}
        />
      )}
      {/* eslint-enable @next/next/no-img-element */}
      <svg
        aria-hidden="true"
        viewBox="-50 -50 100 100"
        className="absolute inset-0 size-full overflow-visible"
      >
        <g className={gaya.busur} style={{ rotate: `${sisa * 360}deg` }}>
          <circle
            cy="-46"
            r={besar ? 5 : 8}
            fill="var(--w-f5b256,#F5B256)"
            opacity=".22"
          />
          <circle cy="-46" r={besar ? 1.9 : 3} fill="var(--w-fff3d2,#FFF3D2)" />
        </g>
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`font-[family-name:var(--font-garamond)] leading-none font-semibold text-[color:var(--w-f6e3b4,#F6E3B4)] lining-nums tabular-nums ${besar ? "text-[76px]" : "text-[36px]"}`}
        >
          <Angka nilai={nilai} />
        </span>
        <span className={besar ? "text-lg" : "text-sm"}>{nama}</span>
      </p>
    </div>
  );
}

function MenujuHari({ tema, data }) {
  const [[, hari], [, jam], [, menit], [, detik]] = useSisaWaktu(data);
  const tiba = !hari && !jam && !menit && !detik;
  return (
    <section
      aria-label="Hitung mundur"
      className={`relative overflow-clip px-6 pt-52 pb-20 text-center ${gaya.hidup}`}
    >
      <Taman sudut="atas">
        <Luruh lambat={1.8} />
      </Taman>
      <div aria-hidden="true" className={gaya.pendar} style={{ top: "42%" }} />
      <motion.div {...muncul()} className="relative">
        <h2
          className="text-[46px] leading-none"
          style={{ fontFamily: tema.font, color: tema.aksen }}
        >
          {tiba ? "Hari bahagia kami" : "Menuju hari bahagia"}
        </h2>
        <p className="mt-3 font-semibold">
          {uraiTanggal(data.tanggal).panjang}
        </p>
      </motion.div>
      <motion.div
        {...muncul(0.2)}
        role="timer"
        className="relative mt-14 flex flex-col items-center gap-14"
      >
        <Cincin
          besar
          nama="Hari"
          nilai={hari}
          sisa={(jam * 60 + menit) / 1440}
        />
        <div className="grid w-full max-w-84 grid-cols-3 gap-5">
          <Cincin nama="Jam" nilai={jam} sisa={(menit * 60 + detik) / 3600} />
          <Cincin nama="Menit" nilai={menit} sisa={detik / 60} />
          <Cincin nama="Detik" nilai={detik} sisa={detik / 60} />
        </div>
      </motion.div>
    </section>
  );
}

const namaAcara = (nama) => (/^akad$/i.test(nama.trim()) ? "Akad Nikah" : nama);

// Halaman acara di balik tirai pelaminan bersulam kasab, yang terbuka saat
// digulir sampai ke sini
function HalamanAcara({ tema, data }) {
  const ref = useRef(null);
  const terlihat = useInView(ref, { once: true, amount: 0.3 });
  const kelompok = kelompokAcara(data);
  const jam = (a) =>
    `${a.mulai} ${a.selesai ? `sampai ${a.selesai}` : ""} ${data.zona ?? "WIB"}`;
  const tombol = `flex min-h-12 w-full items-center justify-center rounded-lg px-4 font-bold ${FOKUS_TERANG}`;
  return (
    <section
      ref={ref}
      aria-label="Waktu dan tempat acara"
      className={`relative overflow-clip pt-36 pb-14 text-center ${gaya.panggung} ${gaya.hidup} ${terlihat ? gaya.terbuka : ""}`}
    >
      <div
        aria-hidden="true"
        className={gaya.pendar}
        style={{ top: "390px" }}
      />
      <div className={`relative mx-auto w-[62%] ${gaya.isiacara}`}>
        {kelompok.map(({ kunci, tanggal, tempat, acara }, n) => {
          const [utama, ...lain] = acara;
          const { panjang, pendek } = uraiTanggal(tanggal);
          const [angka, bulan, tahun] = pendek.split(" ");
          const hariSama = n > 0 && tanggal === kelompok[n - 1].tanggal;
          return (
            <div key={kunci} className={n ? "mt-14" : ""}>
              <h2
                className="mx-auto max-w-44 text-[58px] leading-[0.88] text-balance"
                style={{ fontFamily: tema.font, color: tema.aksen }}
              >
                {namaAcara(utama.nama)}
              </h2>
              {hariSama ? (
                <p className="mt-5 text-lg font-semibold">{panjang}</p>
              ) : (
                <>
                  <p className="mt-5 text-lg font-semibold">
                    {panjang.split(",")[0]}
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-garamond)] font-semibold text-[color:var(--w-f6e3b4,#F6E3B4)]">
                    <span className="block text-[92px] leading-[0.9] lining-nums">
                      {angka}
                    </span>
                    <span className="mt-2 block text-[27px] leading-tight lining-nums">
                      {bulan} {tahun}
                    </span>
                  </p>
                </>
              )}
              <p className="mt-3 text-lg">{jam(utama)}</p>
              <div className="my-6">
                <Bilah />
              </div>
              <p className="text-xl font-bold text-balance">{tempat.nama}</p>
              <p className="mt-1 text-balance">{tempat.alamat}</p>
              <div className="mt-6 flex flex-col gap-2.5">
                <a
                  href={tautanPeta(tempat)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${tombol} bg-[color:var(--w-cdb080,#CDB080)] text-[color:var(--w-1f120c,#1F120C)]`}
                >
                  Buka peta
                </a>
                <a
                  href={tautanKalender(data, kelompok[n])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${tombol} border-[1.5px] border-[color:var(--w-cdb080,#CDB080)]/60 text-[color:var(--w-f3e6cb,#F3E6CB)]`}
                >
                  Simpan ke kalender
                </a>
              </div>
              {lain.map((a, i) => (
                <div key={i} className="mt-9">
                  <h3
                    className="text-[42px] leading-none"
                    style={{ fontFamily: tema.font, color: tema.aksen }}
                  >
                    {namaAcara(a.nama)}
                  </h3>
                  <p className="mt-3 text-lg">{jam(a)}</p>
                  <p className="text-balance">Di hari dan tempat yang sama</p>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <div aria-hidden="true" className={gaya.tirai} />
      <div aria-hidden="true" className={`${gaya.tirai} ${gaya.tiraikanan}`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <GambarTema
        src="/tema/seulanga/lambai.webp"
        alt=""
        className={gaya.lambai}
      />
    </section>
  );
}

function Orang({ tema, foto, orang }) {
  return (
    <div className="relative text-center">
      <div aria-hidden="true" className={gaya.pendar} style={{ top: "36%" }} />
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.94 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="@container-size relative mx-auto aspect-800/1160 w-[64%] max-w-70 [&>div]:top-0! [&>div]:w-full! [&_img]:block [&_img]:w-full">
          <Bingkai foto={foto} label={`Foto ${orang.panggilan}`} />
        </div>
      </motion.div>
      <motion.div {...muncul(0.25)} className="relative">
        <h2
          className="mt-6 text-[52px] leading-none text-balance"
          style={{ fontFamily: tema.font, color: tema.aksen }}
        >
          <NamaLengkap nama={orang.lengkap} />
        </h2>
        <p className="mx-auto mt-3 max-w-[30ch] text-balance">
          {orang.keluarga}
        </p>
        <Instagram nama={orang.instagram} />
      </motion.div>
    </div>
  );
}

// Dipakai tema dengan susunan "seulanga"
export default function Seulanga({
  tema,
  data,
  slug,
  booth,
  pemutar,
  titipSuara,
}) {
  const { wanita, pria, kutipan, susun = {} } = data;
  const dikutip = adaKutipan(kutipan) ? kutipan : kutipanBawaan("seulanga");
  const satu = (i, ...bagian) =>
    tema.mempelai[i] ?? tema.galeri[i] ?? potongan(tema.foto, ...bagian);
  return (
    <div className="relative overflow-x-clip">
      <section className="relative h-dvh min-h-140">
        <div className={`${gaya.layar} ${gaya.dalam}`}>
          <div className={gaya.latar} />
          <div className={gaya.gelap} />
          <Bingkai foto={tema.foto} />
          <Sudut />
          <Luruh />
          <div className={gaya.tengah}>
            <div>
              <p
                className={`${gaya.judul} ${gaya.muncul}`}
                style={{ "--awal": `${MASUK + 0.5}s` }}
              >
                THE WEDDING OF
              </p>
              <h1>
                <NamaCahaya
                  a={wanita.panggilan}
                  b={pria.panggilan}
                  mulai={MASUK + 0.9}
                  lama={3.2}
                />
              </h1>
            </div>
          </div>
          <p
            className={`${gaya.tanggal} ${gaya.bawahnama} ${gaya.muncul}`}
            style={{ "--awal": `${MASUK + 5.4}s` }}
          >
            {uraiTanggal(data.tanggal).panjang}
          </p>
        </div>
      </section>
      {pemutar}
      <Susun
        tema={tema}
        data={data}
        isi={{
          // Dipasang ulang saat kutipannya diganti, supaya diketik dari awal
          kutipan: (
            <Kutipan
              key={`${dikutip.arab}${dikutip.teks}${dikutip.tampil}`}
              k={dikutip}
            />
          ),
          mempelai: (
            <section
              aria-label="Kedua mempelai"
              className={`relative overflow-clip px-6 pt-10 pb-10 ${gaya.hidup}`}
            >
              <Taman>
                <Luruh jumlah={6} lambat={2.4} />
              </Taman>
              <motion.div {...muncul()} className="relative text-center">
                <h2
                  className={`font-[family-name:var(--font-garamond)] text-[min(29px,7.4vw)] leading-tight font-semibold text-[color:var(--w-f0dcae,#F0DCAE)] ${susun.salam ? "text-balance" : "whitespace-nowrap"}`}
                >
                  {susun.salam ?? "Assalamualaikum Wr. Wb."}
                </h2>
                <p className="mx-auto mt-4 max-w-[36ch] whitespace-pre-line text-balance">
                  {susun.pembuka ??
                    "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:"}
                </p>
              </motion.div>
              <div className="relative mt-12">
                <Orang tema={tema} foto={satu(0, 50, 0, 106)} orang={wanita} />
                <motion.p
                  {...muncul()}
                  aria-hidden="true"
                  className="my-8 text-center text-[64px] leading-none"
                  style={{ fontFamily: tema.font, color: tema.aksen }}
                >
                  &amp;
                </motion.p>
                <Orang tema={tema} foto={satu(1, 50, 30, 118)} orang={pria} />
              </div>
            </section>
          ),
          mundur: <MenujuHari tema={tema} data={data} />,
          acara: <HalamanAcara tema={tema} data={data} />,
          galeri: <GaleriSeulanga tema={tema} />,
          cerita: <Kisah tema={tema} data={data} />,
          hadiah: <LoveGift tema={tema} data={data} />,
          ucapan: <Buku tema={tema} data={data} slug={slug} />,
          suara: titipSuara && (
            <div className="[&_h2]:text-center [&_h2]:text-[48px] [&_h2]:leading-none [&_p]:mx-auto [&_p]:text-center [&_p]:text-balance [&_section]:py-8 [&_section>div]:justify-center [&_section>div_p]:mx-0">
              {titipSuara}
            </div>
          ),
          booth: booth && <AjakFoto tema={tema} href={booth} />,
          siaran: <Siaran tema={tema} data={data} />,
          busana: <WarnaBusana tema={tema} data={data} />,
          turut: <Undang tema={tema} data={data} />,
        }}
      />
      <motion.div {...muncul()} className="px-6 pt-10 pb-14 text-center">
        <div
          aria-hidden="true"
          className="mx-auto mb-5 flex w-52 items-center gap-3 before:h-px before:flex-1 before:bg-linear-to-l before:from-[color:var(--w-cdb080,#CDB080)]/70 before:to-transparent after:h-px after:flex-1 after:bg-linear-to-r after:from-[color:var(--w-cdb080,#CDB080)]/70 after:to-transparent"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/tema/seulanga/bunga.svg" alt="" className="w-7" />
        </div>
        <p className="mx-auto max-w-[34ch] font-[family-name:var(--font-garamond)] text-[18px] leading-[1.55] whitespace-pre-line font-semibold text-balance text-[color:var(--w-eaddc3,#EADDC3)]">
          {susun.penutup ?? (
            <>
              {" "}
              <span
                className="mb-1.5 block text-[38px] leading-none font-normal"
                style={{ fontFamily: tema.font, color: tema.aksen }}
              >
                Suatu kebahagiaan
              </span>{" "}
              dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
              hadir dan memberikan doa restu kepada kami.
            </>
          )}
        </p>
      </motion.div>
      <section className="relative aspect-9/16 w-full [mask-image:linear-gradient(transparent,#000_80px,#000_90%,transparent)]">
        <Rumoh>
          <p
            className="mb-[1.6cqh] text-[40px] leading-none text-[color:var(--w-f0dcae,#F0DCAE)]"
            style={{ fontFamily: tema.font }}
          >
            Teurimong gaseh
          </p>
          <div className="mb-[9cqh]">
            <NamaCahaya a={wanita.panggilan} b={pria.panggilan} />
          </div>
        </Rumoh>
      </section>
    </div>
  );
}
