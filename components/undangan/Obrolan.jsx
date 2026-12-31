"use client";

import {
  CalendarPlus,
  ChevronDown,
  Forward,
  MapPin,
  Pause,
  Pin,
  Play,
  Send,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { FOKUS, FOKUS_TERANG } from "@/components/landing/gaya";
import { disembunyikan } from "@/lib/susun";
import { uraiTanggal } from "@/lib/tanggal";
import {
  Instagram,
  kelompokAcara,
  tautanKalender,
  tautanPeta,
  useSisaWaktu,
} from "./Bagian";
import { Penampil } from "./Linimasa";
import {
  DaftarHadiah,
  KolomUcapan,
  TOMBOL,
  bagianTambahan,
  ke,
  pengambilFoto,
  semuaFoto,
  ukuranNama,
} from "./Sosial";
import Susun, { useJudul } from "./Susun";
import AyatArab, { pakaiArti } from "./AyatArab";
import NamaLengkap from "./NamaLengkap";

const NADA = {
  tombol: "bg-[color:var(--w-5a3fc0,#5A3FC0)] text-white",
  garis: "border-[color:var(--w-2a1c3d,#2A1C3D)]/20",
  isian:
    "border-[color:var(--w-2a1c3d,#2A1C3D)]/35 bg-white text-[color:var(--w-2a1c3d,#2A1C3D)] placeholder:text-[color:var(--w-2a1c3d,#2A1C3D)]/65",
  redup: "text-[color:var(--w-2a1c3d,#2A1C3D)]/75",
  sorot: "text-[color:var(--w-5a3fc0,#5A3FC0)]",
  pilih:
    "has-checked:border-[color:var(--w-5a3fc0,#5A3FC0)] has-checked:bg-[color:var(--w-5a3fc0,#5A3FC0)] has-checked:text-white has-focus-visible:outline-[color:var(--w-5a3fc0,#5A3FC0)]",
  balon:
    "bg-[color:var(--w-f9d9c6,#F9D9C6)] text-[color:var(--w-2a1c3d,#2A1C3D)]",
  fokus: FOKUS,
};
const UNGU = `${TOMBOL} bg-[color:var(--w-5a3fc0,#5A3FC0)] text-white ${FOKUS}`;
const PUCAT = `${TOMBOL} bg-[color:var(--w-e9e3fb,#E9E3FB)] text-[color:var(--w-3b2a7e,#3B2A7E)] ${FOKUS}`;

// Coretan kecil di latar, digambar sendiri: hati, cincin, bunga, amplop
const CORETAN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" fill="none" stroke="#B4653F" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".17"><path d="M28 38c-8-6-11-10-11-15 0-6 8-8 11-2 3-6 11-4 11 2 0 5-3 9-11 15z"/><circle cx="98" cy="34" r="9"/><circle cx="110" cy="34" r="9"/><path d="M24 96h30v20H24zM24 96l15 11 15-11"/><path d="M112 96c4-8 12-4 8 3 8-1 8 8 0 8 4 7-5 11-8 4-3 7-12 3-8-4-8 0-8-9 0-8-4-7 4-11 8-3z"/><path d="M66 66l3 6 6 1-5 4 2 6-6-3-6 3 2-6-5-4 6-1z"/></svg>',
)}")`;

const WARNA = {
  wanita: "var(--w-b3304f,#B3304F)",
  pria: "var(--w-1d675c,#1D675C)",
};

function Keterangan({ children }) {
  const tulisan = useJudul(children);
  return (
    <p className="mx-auto my-3 w-fit max-w-[88%] rounded-full bg-[color:var(--w-3b2a7e,#3B2A7E)] px-4 py-1.5 text-center text-[15px] leading-snug font-semibold text-balance text-white">
      {tulisan}
    </p>
  );
}

const Mengetik = () => (
  <span aria-hidden="true" className="flex gap-1.5 px-4 py-4">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="size-2 rounded-full bg-[color:var(--w-2a1c3d,#2A1C3D)]/55"
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.13 }}
      />
    ))}
  </span>
);

// Satu gelembung. Sebelum isinya muncul, titik-titik mengetik tampil sebentar.
// Tempatnya sudah disediakan, jadi halamannya tidak meloncat.
function Balon({ dari, data, saya, lanjut, lebar, rapat, children }) {
  const diam = useReducedMotion();
  const [tahap, setTahap] = useState("tunggu");
  const jam = useRef(null);
  useEffect(() => () => clearTimeout(jam.current), []);
  const muncul = diam || tahap === "tampil";
  const orang = dari && data[dari];
  return (
    <motion.div
      viewport={{ once: true, amount: 0.15 }}
      onViewportEnter={() => {
        setTahap("ketik");
        jam.current = setTimeout(() => setTahap("tampil"), 480);
      }}
      className={`relative flex ${saya ? "justify-end" : "justify-start"} ${lanjut ? "mt-1.5" : "mt-4"}`}
    >
      {!muncul && tahap === "ketik" && (
        <span
          className={`absolute top-0 rounded-2xl ${saya ? "right-0 bg-[color:var(--w-d9cffa,#D9CFFA)]" : "left-0 bg-white"}`}
        >
          <Mengetik />
        </span>
      )}
      <motion.div
        initial={false}
        animate={{ opacity: muncul ? 1 : 0, scale: muncul ? 1 : 0.92 }}
        transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
        className={`min-w-0 rounded-2xl shadow-[0_1px_2px_rgb(42_28_61/0.18)] ${saya ? "origin-top-right bg-[color:var(--w-d9cffa,#D9CFFA)]" : "origin-top-left bg-white"} ${lanjut ? "" : saya ? "rounded-tr-md" : "rounded-tl-md"} ${lebar ? "w-[88%]" : "max-w-[86%]"} ${rapat ? "p-1.5" : "px-4 py-3"}`}
      >
        {orang && !lanjut && (
          <p
            className={`text-[15px] font-bold ${rapat ? "px-2.5 pt-1.5 pb-1.5" : "mb-0.5"}`}
            style={{ color: WARNA[dari] }}
          >
            {orang.panggilan}
          </p>
        )}
        {children}
      </motion.div>
    </motion.div>
  );
}

function Kontak({ orang, foto }) {
  return (
    <>
      <div
        role="img"
        aria-label={`Foto ${orang.panggilan}`}
        className="aspect-square rounded-xl"
        style={{ background: foto }}
      />
      <div className="px-2.5 pt-3 pb-2">
        <h3 className="text-xl leading-[1.15] font-extrabold tracking-[-0.02em] text-balance">
          <NamaLengkap nama={orang.lengkap} />
        </h3>
        {orang.keluarga && (
          <p className="mt-1 leading-snug">{orang.keluarga}</p>
        )}
        <Instagram
          nama={orang.instagram}
          className="wrap-anywhere text-[color:var(--w-5a3fc0,#5A3FC0)] no-underline!"
        />
      </div>
    </>
  );
}

// Peta kecil digambar sendiri, tidak memuat peta sungguhan supaya ringan
const Peta = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 320 130"
    className="block w-full rounded-xl"
  >
    <path fill="var(--w-dcebd8,#DCEBD8)" d="M0 0h320v130H0z" />
    <path
      fill="var(--w-bbddf2,#BBDDF2)"
      d="M0 96c60-22 96 10 150 2s100-34 170-14v46H0z"
    />
    <g stroke="#fff" strokeWidth="9" fill="none">
      <path d="M-5 40h330M70-5v100M180-5v95M250-5v88" />
    </g>
    <path d="M-5 74L330 14" stroke="var(--w-ffd98a,#FFD98A)" strokeWidth="10" />
    <path
      d="M160 82c-16-20-24-29-24-41a24 24 0 0 1 48 0c0 12-8 21-24 41z"
      fill="var(--w-5a3fc0,#5A3FC0)"
    />
    <circle cx="160" cy="41" r="9" fill="#fff" />
  </svg>
);

function Album({ foto, onBuka }) {
  const tampil = foto.slice(0, 4);
  const sisa = foto.length - tampil.length;
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {tampil.map((f, i) => (
        <button
          key={i}
          type="button"
          aria-label={
            i === 3 && sisa ? `Buka ${sisa} foto lainnya` : `Buka foto ${i + 1}`
          }
          onClick={() => onBuka(i)}
          className={`relative aspect-square cursor-pointer overflow-clip rounded-xl ${tampil.length === 3 && i === 0 ? "col-span-2 aspect-2/1" : ""} ${FOKUS}`}
          style={{ background: f }}
        >
          {i === 3 && sisa > 0 && (
            <span className="absolute inset-0 grid place-items-center bg-[color:var(--w-2a1c3d,#2A1C3D)]/65 text-3xl font-extrabold text-white">
              +{sisa}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

// Pesan yang disematkan: hitung mundur, selalu terlihat di bawah nama grup
function Sematan({ data }) {
  const sisa = useSisaWaktu(data);
  const di = sisa.findIndex(([, n]) => n > 0);
  const waktu = sisa
    .slice(Math.max(di, 0), Math.max(di, 0) + 3)
    .map(([satuan, n]) => `${n} ${satuan.toLowerCase()}`)
    .join(" ");
  return (
    <button
      type="button"
      onClick={() => ke("acara")}
      className="flex min-h-12 w-full cursor-pointer items-center gap-3 bg-white px-4 text-left text-[color:var(--w-2a1c3d,#2A1C3D)] shadow-[0_2px_8px_rgb(42_28_61/0.14)] -outline-offset-4 focus-visible:outline-3 focus-visible:outline-[color:var(--w-5a3fc0,#5A3FC0)]"
    >
      <Pin
        aria-hidden="true"
        size={18}
        className="shrink-0 text-[color:var(--w-5a3fc0,#5A3FC0)]"
      />
      <span className="min-w-0 flex-1 truncate font-semibold tabular-nums">
        {di < 0 ? "Hari ini kami sah!" : `${waktu} lagi`}
      </span>
      <ChevronDown aria-hidden="true" size={20} className="shrink-0" />
    </button>
  );
}

function Lembar({ id, judul, children }) {
  const tulisan = useJudul(judul);
  return (
    <section
      id={id}
      className="mt-6 scroll-mt-34 rounded-3xl bg-white px-5 pt-6 pb-7"
    >
      <h2 className="mb-5 text-[26px] leading-[1.1] font-extrabold tracking-[-0.035em]">
        {tulisan}
      </h2>
      {children}
    </section>
  );
}

// Dipakai tema dengan susunan "obrolan": kabar nikah disampaikan lewat obrolan
// grup, tiap isinya satu pesan dari kedua mempelai
export default function Obrolan({
  tema,
  data,
  tamu,
  slug,
  booth,
  pemutar,
  titipSuara,
  musik,
  pakai,
}) {
  const [lihat, setLihat] = useState(null);
  const { wanita, pria, kutipan, cerita, susun = {} } = data;
  const foto = pengambilFoto(tema);
  const album = semuaFoto(tema);
  const grup = `Nikahan ${wanita.panggilan} & ${pria.panggilan}`;
  const tanggal = uraiTanggal(data.tanggal);
  const tambahan = bagianTambahan({ data, booth, nada: NADA });
  const ambil = (id) => tambahan.find((b) => b.id === id);
  const busana = ambil("busana");
  const siaran = ambil("siaran");
  const ajakFoto = ambil("booth");
  return (
    <div
      className="relative bg-[color:var(--w-f9d9c6,#F9D9C6)] text-[color:var(--w-2a1c3d,#2A1C3D)]"
      style={{ backgroundImage: CORETAN }}
    >
      <header className="sticky top-0 z-10">
        <div className="flex items-center gap-3 bg-[color:var(--w-3b2a7e,#3B2A7E)] px-4 py-3 text-white">
          <span
            aria-hidden="true"
            className="size-12 shrink-0 rounded-full border-2 border-white/80"
            style={{ background: tema.foto }}
          />
          <h1 className="min-w-0 flex-1 leading-tight">
            <span
              className="block truncate font-bold"
              style={{ fontSize: ukuranNama(grup, 19, 132) }}
            >
              {grup}
            </span>
            <span className="block truncate text-[15px] font-normal text-white/85">
              {wanita.panggilan}, {pria.panggilan}, kamu
            </span>
          </h1>
          <button
            type="button"
            data-musik
            aria-pressed={musik.nyala}
            aria-label={musik.nyala ? "Matikan musik" : "Putar musik"}
            onClick={musik.nyala ? musik.matikan : musik.cobaLagi}
            className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 ${FOKUS_TERANG}`}
          >
            {musik.nyala ? (
              <Pause aria-hidden="true" size={20} fill="currentColor" />
            ) : (
              <Play aria-hidden="true" size={20} fill="currentColor" />
            )}
          </button>
        </div>
        <Sematan data={data} />
      </header>
      {pemutar}

      <div className="px-3.5 pt-4 pb-28">
        <Keterangan>
          {wanita.panggilan} menambahkan {tamu}
        </Keterangan>
        <Balon dari="wanita" data={data}>
          {susun.salam ?? "Halo"}{" "}
          <strong className="wrap-anywhere">{tamu}</strong>! Akhirnya masuk grup
          juga.
        </Balon>
        <Balon dari="wanita" data={data} lanjut>
          <span className="whitespace-pre-line">
            {susun.pembuka ?? "Kami berdua mau kasih kabar."}
          </span>
        </Balon>
        <Balon dari="pria" data={data} rapat lebar>
          <div
            role="img"
            aria-label="Foto pasangan"
            className="aspect-4/5 rounded-xl"
            style={{ background: tema.foto }}
          />
          <p className="px-2.5 pt-3 pb-2 text-[26px] leading-[1.1] font-extrabold tracking-[-0.035em]">
            Kami menikah!
            <span className="mt-1.5 block text-lg font-semibold tracking-normal">
              {tanggal.panjang}
            </span>
          </p>
        </Balon>
        <Balon saya>Wah, selamat ya! Ceritain dong.</Balon>

        <Susun
          tema={tema}
          data={data}
          isi={{
            mempelai: (
              <>
                {" "}
                <Keterangan>Kenalan dulu</Keterangan>
                <Balon dari="wanita" data={data} rapat lebar>
                  <Kontak orang={wanita} foto={tema.mempelai[0] ?? foto(0)} />
                </Balon>
                <Balon dari="pria" data={data} rapat lebar>
                  <Kontak orang={pria} foto={tema.mempelai[1] ?? foto(1)} />
                </Balon>
              </>
            ),
            cerita: cerita.length > 0 && (
              <>
                <Keterangan>Cerita kami</Keterangan>
                {cerita.map((c, i) => (
                  <Balon key={i} dari={i % 2 ? "pria" : "wanita"} data={data}>
                    {c.waktu && (
                      <span className="mb-1.5 inline-block rounded-full bg-[color:var(--w-f9d9c6,#F9D9C6)] px-3 py-0.5 text-[15px] font-bold">
                        {c.waktu}
                      </span>
                    )}
                    {c.judul && (
                      <h3 className="text-lg leading-snug font-extrabold">
                        {c.judul}
                      </h3>
                    )}
                    {c.isi && <p className="mt-1">{c.isi}</p>}
                  </Balon>
                ))}
                <Balon saya>Ya ampun, lucu banget ceritanya.</Balon>
              </>
            ),
            kutipan: kutipan?.teks && (
              <Balon dari="pria" data={data}>
                <p className="mb-1 flex items-center gap-1.5 text-[15px] text-[color:var(--w-2a1c3d,#2A1C3D)]/75">
                  <Forward aria-hidden="true" size={16} />
                  Diteruskan
                </p>
                <blockquote>
                  <AyatArab k={kutipan} />
                  {pakaiArti(kutipan) && (
                    <p className="text-lg leading-snug font-semibold">
                      {kutipan.teks}
                    </p>
                  )}
                  {kutipan.sumber && (
                    <footer className="mt-1.5 text-[15px]">
                      {kutipan.sumber}
                    </footer>
                  )}
                </blockquote>
              </Balon>
            ),
            acara: (
              <div id="acara" className="scroll-mt-32">
                <Keterangan>Waktu dan tempat</Keterangan>
                {kelompokAcara(data).map((k, i) => (
                  <Balon
                    key={k.kunci}
                    dari={i % 2 ? "pria" : "wanita"}
                    data={data}
                    rapat
                    lebar
                  >
                    <Peta />
                    <div className="px-2.5 pt-3.5 pb-2.5">
                      <p className="text-[22px] leading-[1.15] font-extrabold tracking-[-0.03em]">
                        {uraiTanggal(k.tanggal).panjang}
                      </p>
                      <dl className="mt-3 border-b border-[color:var(--w-2a1c3d,#2A1C3D)]/15">
                        {k.acara.map((a, n) => (
                          <div
                            key={n}
                            className="flex items-baseline justify-between gap-3 border-t border-[color:var(--w-2a1c3d,#2A1C3D)]/15 py-2.5"
                          >
                            <dt className="font-bold">{a.nama}</dt>
                            <dd className="shrink-0 tabular-nums">
                              {a.mulai}
                              {a.selesai && ` sampai ${a.selesai}`}{" "}
                              {data.zona ?? "WIB"}
                            </dd>
                          </div>
                        ))}
                      </dl>
                      <p className="mt-3.5 text-lg leading-snug font-extrabold">
                        {k.tempat.nama}
                      </p>
                      {k.tempat.alamat && (
                        <p className="mt-0.5 leading-snug">{k.tempat.alamat}</p>
                      )}
                      <div className="mt-4 flex flex-wrap gap-2">
                        <a
                          href={tautanPeta(k.tempat)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={UNGU}
                        >
                          <MapPin aria-hidden="true" size={18} />
                          Buka peta
                        </a>
                        <a
                          href={tautanKalender(data, k)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={PUCAT}
                        >
                          <CalendarPlus aria-hidden="true" size={18} />
                          Simpan
                        </a>
                      </div>
                    </div>
                  </Balon>
                ))}
              </div>
            ),
            busana: busana && (
              <Balon dari="wanita" data={data}>
                {data.busana.catatan || "Bajunya pakai warna senada ini, ya."}
                {busana.warna.length > 0 && (
                  <ul
                    aria-label="Pilihan warna"
                    className="mt-3 mb-1 flex gap-2"
                  >
                    {busana.warna.map((w, i) => (
                      <li
                        key={i}
                        aria-label={`Warna ${i + 1}`}
                        className="size-11 rounded-full border border-[color:var(--w-2a1c3d,#2A1C3D)]/15"
                        style={{ backgroundColor: w }}
                      />
                    ))}
                  </ul>
                )}
              </Balon>
            ),
            galeri: album.length > 1 && (
              <Balon dari="pria" data={data} rapat lebar>
                <Album
                  foto={album}
                  onBuka={(awal) =>
                    setLihat({ isi: album.map((f) => ({ foto: f })), awal })
                  }
                />
              </Balon>
            ),
            siaran: siaran && (
              <Balon dari="wanita" data={data}>
                <p>Yang belum bisa datang, nonton dari rumah saja.</p>
                <a
                  href={data.siaran}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-3 mb-1 ${UNGU}`}
                >
                  Buka siaran
                </a>
              </Balon>
            ),
            booth: ajakFoto && (
              <Balon dari="pria" data={data}>
                {ajakFoto.isi}
              </Balon>
            ),
            ucapan: (
              <Lembar id="ucapan" judul="Balas di grup">
                <KolomUcapan data={data} slug={slug} nada={NADA} />
              </Lembar>
            ),
            suara: titipSuara && (
              <div className="mt-4 overflow-clip rounded-3xl bg-[color:var(--w-3b2a7e,#3B2A7E)] text-white [&_h2]:text-[26px]! [&_h2]:font-extrabold! [&_h2]:tracking-[-0.035em] [&_section]:px-5! [&_section]:py-7!">
                {titipSuara}
              </div>
            ),
            hadiah: data.amplop?.length > 0 && (
              <>
                <Balon dari="wanita" data={data}>
                  Banyak yang tanya soal hadiah, jadi kami taruh di sini.
                </Balon>
                <Lembar id="hadiah" judul="Tanda kasih">
                  <DaftarHadiah data={data} nada={NADA} />
                </Lembar>
              </>
            ),
            turut: data.turut?.length > 0 && (
              <Lembar id="turut" judul="Turut mengundang">
                {ambil("turut").isi}
              </Lembar>
            ),
          }}
        />
        <Balon dari="wanita" data={data}>
          <span className="whitespace-pre-line">
            {susun.penutup ?? "Terima kasih ya, sampai jumpa di sana!"}
          </span>
        </Balon>
        {!susun.penutup && (
          <Balon dari="pria" data={data}>
            Jangan lupa makan yang banyak.
          </Balon>
        )}
        <a
          href="/"
          target="_top"
          className={`mx-auto mt-8 flex min-h-11 w-fit items-center rounded-full bg-[color:var(--w-3b2a7e,#3B2A7E)] px-5 font-semibold text-white ${FOKUS}`}
        >
          Dibuat dengan Reka
        </a>
      </div>

      <div className="sticky bottom-3 z-10 flex h-0 flex-col items-end justify-end gap-2.5 px-3">
        {pakai}
        {!disembunyikan(susun, "ucapan") && (
          <button
            type="button"
            onClick={() => ke("ucapan")}
            className={`flex min-h-14 w-full shrink-0 cursor-pointer items-center justify-between rounded-full bg-white pr-1.5 pl-5 text-left text-[color:var(--w-2a1c3d,#2A1C3D)]/80 shadow-[0_6px_22px_rgb(42_28_61/0.28)] ${FOKUS}`}
          >
            Balas undangan
            <span className="grid size-11 place-items-center rounded-full bg-[color:var(--w-5a3fc0,#5A3FC0)] text-white">
              <Send aria-hidden="true" size={19} />
            </span>
          </button>
        )}
      </div>
      <AnimatePresence>
        {lihat && <Penampil {...lihat} onTutup={() => setLihat(null)} />}
      </AnimatePresence>
    </div>
  );
}
