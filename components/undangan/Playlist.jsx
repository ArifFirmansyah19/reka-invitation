"use client";

import { CalendarPlus, MapPin, Pause, Play, SkipForward } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { susunDaftar, tandaSusun } from "@/lib/susun";
import { uraiTanggal } from "@/lib/tanggal";
import { IsiUtuh } from "./FotoUtuh";
import {
  Instagram,
  kelompokAcara,
  tautanKalender,
  tautanPeta,
  useSisaWaktu,
} from "./Bagian";
import {
  DaftarHadiah,
  KolomUcapan,
  NamaBerdua,
  TOMBOL,
  bagianTambahan,
  ke,
  pengambilFoto,
  semuaFoto,
} from "./Sosial";
import { SatuBagian } from "./Susun";
import AyatArab, { adaKutipan, pakaiArti } from "./AyatArab";
import NamaLengkap from "./NamaLengkap";

const NADA = {
  tombol:
    "bg-[color:var(--w-ffc58a,#FFC58A)] text-[color:var(--w-3a1420,#3A1420)]",
  garis: "border-[color:var(--w-ffc58a,#FFC58A)]/35",
  isian:
    "border-[color:var(--w-ffc58a,#FFC58A)]/35 bg-white/8 text-[color:var(--w-fff1e4,#FFF1E4)] placeholder:text-[color:var(--w-fff1e4,#FFF1E4)]/65",
  redup: "text-[color:var(--w-fff1e4,#FFF1E4)]/75",
  sorot: "text-[color:var(--w-ffc58a,#FFC58A)]",
  pilih:
    "has-checked:border-[color:var(--w-ffc58a,#FFC58A)] has-checked:bg-[color:var(--w-ffc58a,#FFC58A)] has-checked:text-[color:var(--w-3a1420,#3A1420)] has-focus-visible:outline-white",
  balon:
    "bg-[color:var(--w-c2543c,#C2543C)] text-[color:var(--w-fff1e4,#FFF1E4)]",
};

const Batang = ({ nyala, className = "h-4 w-4" }) => (
  <span
    aria-hidden="true"
    className={`flex items-end gap-[2px] text-[color:var(--w-ffc58a,#FFC58A)] ${className}`}
  >
    {[0.9, 0.65, 1.15].map((lama, i) => (
      <span
        key={i}
        className="h-full flex-1 origin-bottom animate-irama bg-current motion-reduce:animate-none"
        style={{
          animationDuration: `${lama}s`,
          animationPlayState: nyala ? "running" : "paused",
          transform: `scaleY(${[0.55, 1, 0.4][i]})`,
        }}
      />
    ))}
  </span>
);

// Piringan hitam dengan foto di tengahnya. Berputar selama musiknya bunyi.
const Piringan = ({ foto, nyala, className = "" }) => (
  <div
    aria-hidden="true"
    className={`grid aspect-square animate-[spin_7s_linear_infinite] place-items-center rounded-full motion-reduce:animate-none ${className}`}
    style={{
      background:
        "conic-gradient(from 20deg, #fff0 0 10%, #ffffff24 16%, #fff0 24% 58%, #ffffff1c 66%, #fff0 74%), repeating-radial-gradient(var(--w-120a12,#120A12) 0 2px, var(--w-251624,#251624) 2px 4px)",
      animationPlayState: nyala ? "running" : "paused",
    }}
  >
    <div
      className="grid size-[38%] place-items-center rounded-full border-4 border-[color:var(--w-ffc58a,#FFC58A)]"
      style={{ background: foto }}
    >
      <span className="size-2.5 rounded-full bg-[color:var(--w-120a12,#120A12)]" />
    </div>
  </div>
);

function Pembuka({ tema, data, tamu, nyala }) {
  const { wanita, pria } = data;
  const nama = `${wanita.panggilan} & ${pria.panggilan}`;
  const sisa = useSisaWaktu(data);
  return (
    <section
      className="relative px-6 pt-24 pb-10"
      style={{
        background:
          "linear-gradient(var(--w-c2543c,#C2543C), var(--w-5b2438,#5B2438) 58%, var(--w-1e1020,#1E1020))",
      }}
    >
      <div className="relative mr-[24%] max-w-75">
        <motion.div
          className="absolute inset-y-[3%] left-[3%] aspect-square"
          initial={{ x: 0 }}
          animate={{ x: "36%" }}
          transition={{ duration: 1.3, delay: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <Piringan foto={tema.foto} nyala={nyala} />
        </motion.div>
        <div
          role="img"
          aria-label={`Foto ${nama}`}
          className="relative aspect-square shadow-[0_18px_44px_rgb(20_6_14/0.5)]"
          style={{ background: tema.foto }}
        />
      </div>
      <p className="mt-9 text-lg">
        {data.susun?.salam ?? "Diputar khusus untuk"}{" "}
        <strong className="text-[color:var(--w-ffc58a,#FFC58A)] wrap-anywhere">
          {tamu}
        </strong>
      </p>
      <h1 className="mt-1 leading-[1.05] font-extrabold tracking-[-0.045em] text-balance">
        <NamaBerdua data={data} maks={52} />
      </h1>
      <p className="mt-3 text-lg">{uraiTanggal(data.tanggal).panjang}</p>
      {data.susun?.pembuka && (
        <p className="mt-3 max-w-[34ch] whitespace-pre-line">
          {data.susun.pembuka}
        </p>
      )}
      <div
        role="timer"
        aria-label="Hitung mundur"
        className="mt-8 grid grid-cols-4"
      >
        {sisa.map(([satuan, nilai]) => (
          <p key={satuan} className="leading-tight">
            <span className="block text-[34px] leading-none font-extrabold tracking-[-0.04em] tabular-nums text-[color:var(--w-ffc58a,#FFC58A)]">
              {nilai}
            </span>
            {satuan}
          </p>
        ))}
      </div>
    </section>
  );
}

// Daftar isi undangan, ditulis seperti daftar lagu
function DaftarLagu({ lagu, aktif, nyala }) {
  return (
    <nav aria-label="Isi undangan" className="px-6 pt-4 pb-14">
      <ol>
        {lagu.map((l, i) => {
          const ini = aktif === l.id;
          return (
            <li key={l.id}>
              <button
                type="button"
                onClick={() => ke(l.id)}
                className={`flex min-h-15 w-full cursor-pointer items-center gap-4 border-b border-[color:var(--w-ffc58a,#FFC58A)]/15 text-left ${FOKUS_TERANG}`}
              >
                <span className="grid w-6 shrink-0 text-[color:var(--w-fff1e4,#FFF1E4)]/70 tabular-nums">
                  {ini ? <Batang nyala={nyala} /> : i + 1}
                </span>
                <span
                  className={`flex-1 text-lg font-bold ${ini ? "text-[color:var(--w-ffc58a,#FFC58A)]" : ""}`}
                >
                  {l.judul}
                </span>
                {l.ket && (
                  <span className="shrink-0 text-[15px] text-[color:var(--w-fff1e4,#FFF1E4)]/75">
                    {l.ket}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Kata({ kemajuan, dari, sampai, children }) {
  const opacity = useTransform(kemajuan, [dari, sampai], [0.3, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

// Kutipan seperti lirik: katanya menyala satu per satu mengikuti guliran
function Lirik({ kutipan }) {
  const ref = useRef(null);
  const diam = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.55"],
  });
  const kata = kutipan.teks.split(/\s+/);
  return (
    <blockquote
      data-bagian="kutipan"
      className="bg-[color:var(--w-c2543c,#C2543C)] px-6 py-20 text-white"
    >
      <div ref={ref}>
        <AyatArab k={kutipan} className="pr-8" />
        {pakaiArti(kutipan) && (
          <p
            className={`leading-[1.22] font-extrabold tracking-[-0.03em] ${kata.length > 40 ? "text-[25px]" : "text-[33px]"}`}
          >
            {diam
              ? kutipan.teks
              : kata.map((k, i) => (
                  <Kata
                    key={i}
                    kemajuan={scrollYProgress}
                    dari={i / (kata.length + 2)}
                    sampai={(i + 2) / (kata.length + 2)}
                  >
                    {k}
                  </Kata>
                ))}
          </p>
        )}
      </div>
      {kutipan.sumber && (
        <footer className="mt-6 text-lg">{kutipan.sumber}</footer>
      )}
    </blockquote>
  );
}

function Lagu({ id, judul, nomor, className = "", children }) {
  return (
    <section
      id={id}
      data-lagu={judul}
      className={`scroll-mt-0 px-6 py-14 ${className}`}
    >
      <h2 className="flex items-baseline gap-3 text-[34px] leading-[1.1] font-extrabold tracking-[-0.04em]">
        <span className="text-lg tracking-normal tabular-nums opacity-70">
          {nomor}
        </span>
        {judul}
      </h2>
      <div className="mt-7">{children}</div>
    </section>
  );
}

function Artis({ orang, foto, kanan }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: kanan ? 40 : -40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      className={kanan ? "-mr-6 ml-10" : "mr-10 -ml-6"}
    >
      <div
        role="img"
        aria-label={`Foto ${orang.panggilan}`}
        className={`relative aspect-4/5 ${kanan ? "rounded-l-[36px]" : "rounded-r-[36px]"}`}
        style={{ background: foto }}
      />
      <div className={kanan ? "pr-6" : "pl-6"}>
        <h3 className="mt-4 text-[27px] leading-[1.12] font-extrabold tracking-[-0.03em] text-balance text-[color:var(--w-ffc58a,#FFC58A)]">
          <NamaLengkap nama={orang.lengkap} />
        </h3>
        {orang.keluarga && (
          <p className="mt-2 max-w-[32ch]">{orang.keluarga}</p>
        )}
        <Instagram nama={orang.instagram} className="no-underline!" />
      </div>
    </motion.div>
  );
}

// Tiap babak cerita adalah satu lagu. Ditekan, liriknya terbuka.
function DaftarCerita({ cerita, nyala }) {
  const [buka, setBuka] = useState(0);
  return (
    <ol>
      {cerita.map((c, i) => {
        const ini = buka === i;
        return (
          <li
            key={i}
            className="border-b border-[color:var(--w-ffc58a,#FFC58A)]/20"
          >
            <button
              type="button"
              aria-expanded={ini}
              onClick={() => setBuka(ini ? -1 : i)}
              className={`flex min-h-16 w-full cursor-pointer items-center gap-4 text-left ${FOKUS_TERANG}`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full ${ini ? "bg-[color:var(--w-ffc58a,#FFC58A)] text-[color:var(--w-3a1420,#3A1420)]" : "bg-white/10"}`}
              >
                {ini ? (
                  <Pause aria-hidden="true" size={17} fill="currentColor" />
                ) : (
                  <Play aria-hidden="true" size={17} fill="currentColor" />
                )}
              </span>
              <span
                className={`flex-1 py-2 text-lg leading-snug font-bold ${ini ? "text-[color:var(--w-ffc58a,#FFC58A)]" : ""}`}
              >
                {c.judul || c.waktu}
              </span>
              {c.judul && (
                <span className="flex shrink-0 items-center gap-2 text-[15px] text-[color:var(--w-fff1e4,#FFF1E4)]/75">
                  {ini && <Batang nyala={nyala} className="h-3.5 w-3.5" />}
                  {c.waktu}
                </span>
              )}
            </button>
            <AnimatePresence initial={false}>
              {ini && c.isi && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                  className="overflow-clip"
                >
                  <p className="pb-6 pl-14 text-lg leading-relaxed">{c.isi}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ol>
  );
}

function Jadwal({ data }) {
  return (
    <div className="flex flex-col gap-12">
      {kelompokAcara(data).map((k) => {
        const [hari, sisa] = uraiTanggal(k.tanggal).panjang.split(", ");
        const [angka, ...bulan] = sisa.split(" ");
        return (
          <div key={k.kunci}>
            <p className="flex items-end gap-4">
              <span className="text-[112px] leading-[0.76] font-extrabold tracking-[-0.07em] tabular-nums">
                {angka}
              </span>
              <span className="text-xl leading-tight font-bold">
                {hari}
                <br />
                {bulan.join(" ")}
              </span>
            </p>
            <dl className="mt-8 border-b-2 border-[color:var(--w-3a1420,#3A1420)]">
              {k.acara.map((a, i) => (
                <div
                  key={i}
                  className="flex items-baseline justify-between gap-4 border-t-2 border-[color:var(--w-3a1420,#3A1420)] py-3.5 text-lg"
                >
                  <dt className="font-extrabold">{a.nama}</dt>
                  <dd className="shrink-0 tabular-nums">
                    {a.mulai}
                    {a.selesai && ` sampai ${a.selesai}`} {data.zona ?? "WIB"}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xl leading-snug font-extrabold">
              {k.tempat.nama}
            </p>
            {k.tempat.alamat && <p className="mt-1">{k.tempat.alamat}</p>}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={tautanPeta(k.tempat)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${TOMBOL} bg-[color:var(--w-3a1420,#3A1420)] text-[color:var(--w-fff1e4,#FFF1E4)] ${FOKUS_TERANG}`}
              >
                <MapPin aria-hidden="true" size={19} />
                Buka peta
              </a>
              <a
                href={tautanKalender(data, k)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${TOMBOL} border-2 border-[color:var(--w-3a1420,#3A1420)] ${FOKUS_TERANG}`}
              >
                <CalendarPlus aria-hidden="true" size={19} />
                Simpan
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Galeri sebagai rak album: piringannya mengintip di balik tiap sampul
function RakAlbum({ foto, nyala }) {
  return (
    <ul
      aria-label="Galeri foto"
      className="-mx-6 flex snap-x snap-mandatory scroll-px-6 [scrollbar-width:none] overflow-x-auto px-6 pb-2"
    >
      {foto.map((f, i) => (
        <li key={i} className="relative w-[82%] shrink-0 snap-start pr-[16%]">
          <div className="absolute inset-y-[4%] right-[5%] aspect-square">
            <Piringan foto={f} nyala={nyala} />
          </div>
          <div
            role="img"
            aria-label={`Foto ${i + 1} dari ${foto.length}`}
            className="relative aspect-square shadow-[8px_0_24px_rgb(10_4_10/0.45)]"
          >
            <IsiUtuh gambar={f} />
          </div>
        </li>
      ))}
    </ul>
  );
}

// Batang nada setinggi berbeda, warnanya pilihan busana dari pengantin
const Nada = ({ warna }) => (
  <ul
    aria-label="Pilihan warna"
    className="mt-7 flex h-40 items-end gap-2 border-b-2 border-[color:var(--w-fff1e4,#FFF1E4)]/40"
  >
    {warna.map((w, i) => (
      <motion.li
        key={i}
        aria-label={`Warna ${i + 1}`}
        className="flex-1 origin-bottom rounded-t-lg"
        style={{
          backgroundColor: w,
          height: `${[62, 100, 78, 48, 90, 66][i % 6]}%`,
        }}
        initial={{ scaleY: 0.1 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", bounce: 0.35, delay: i * 0.08 }}
      />
    ))}
  </ul>
);

// Pemutar kecil di bawah layar: judulnya mengikuti bagian yang sedang dibaca,
// garisnya menunjukkan sudah sejauh mana undangannya digulir
function Pemutar({ tema, data, musik, lagu, aktif, kemajuan, pakai }) {
  const di = lagu.findIndex((l) => l.id === aktif);
  const berikut = lagu[di + 1];
  const TOMBOL_BULAT = `grid size-12 shrink-0 cursor-pointer place-items-center rounded-full ${FOKUS_TERANG}`;
  return (
    <div className="sticky bottom-3 z-10 flex h-0 flex-col items-end justify-end gap-2.5 px-3">
      {pakai}
      <div className="relative flex w-full shrink-0 items-center gap-3 overflow-clip rounded-2xl bg-[color:var(--w-4a1d2c,#4A1D2C)] py-2 pr-1.5 pl-2 shadow-[0_10px_30px_rgb(10_4_10/0.55)]">
        <span
          aria-hidden="true"
          className="size-12 shrink-0 rounded-lg"
          style={{ background: tema.foto }}
        />
        <p className="min-w-0 flex-1 leading-tight">
          <strong className="block truncate">
            {lagu[di]?.judul ?? "Undangan kami"}
          </strong>
          <span className="block truncate text-[15px] text-[color:var(--w-fff1e4,#FFF1E4)]/80">
            {data.wanita.panggilan} &amp; {data.pria.panggilan}
          </span>
        </p>
        <button
          type="button"
          data-musik
          aria-pressed={musik.nyala}
          aria-label={musik.nyala ? "Matikan musik" : "Putar musik"}
          onClick={musik.nyala ? musik.matikan : musik.cobaLagi}
          className={`${TOMBOL_BULAT} bg-[color:var(--w-ffc58a,#FFC58A)] text-[color:var(--w-3a1420,#3A1420)]`}
        >
          {musik.nyala ? (
            <Pause aria-hidden="true" size={21} fill="currentColor" />
          ) : (
            <Play aria-hidden="true" size={21} fill="currentColor" />
          )}
        </button>
        <button
          type="button"
          disabled={!berikut}
          aria-label={berikut ? `Lanjut ke ${berikut.judul}` : "Sudah di akhir"}
          onClick={() => ke(berikut.id)}
          className={`-ml-1.5 ${TOMBOL_BULAT} disabled:opacity-35`}
        >
          <SkipForward aria-hidden="true" size={21} fill="currentColor" />
        </button>
        <motion.span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-[color:var(--w-ffc58a,#FFC58A)]"
          style={{ scaleX: kemajuan }}
        />
      </div>
    </div>
  );
}

// Bagian yang sedang ada di tengah layar
// tanda berubah kalau daftar lagunya bertambah atau berkurang
function useAktif(ref, tanda) {
  const [aktif, setAktif] = useState("");
  useEffect(() => {
    const pantau = new IntersectionObserver(
      (masuk) => {
        const kena = masuk.find((m) => m.isIntersecting);
        if (kena) setAktif(kena.target.id);
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    ref.current
      .querySelectorAll("[data-lagu]")
      .forEach((el) => pantau.observe(el));
    return () => pantau.disconnect();
  }, [ref, tanda]);
  return aktif;
}

// Dipakai tema dengan susunan "playlist": seluruh undangan adalah satu daftar
// lagu, tiap bagiannya satu lagu, dan pemutarnya ikut di bawah layar.
export default function Playlist({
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
  const ref = useRef(null);
  const aktif = useAktif(ref, tandaSusun(data.susun));
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const { wanita, pria, kutipan, cerita, susun = {} } = data;
  const foto = pengambilFoto(tema);
  const album = semuaFoto(tema);
  const { nyala } = musik;

  const semua = [
    {
      id: "mempelai",
      judul: "Kenalan dulu",
      isi: (
        <div className="flex flex-col gap-12">
          <Artis orang={wanita} foto={tema.mempelai[0] ?? foto(0)} />
          <Artis orang={pria} foto={tema.mempelai[1] ?? foto(1)} kanan />
        </div>
      ),
    },
    cerita.length > 0 && {
      id: "cerita",
      judul: "Cerita kami",
      ket: `${cerita.length} babak`,
      isi: <DaftarCerita cerita={cerita} nyala={nyala} />,
    },
    {
      id: "acara",
      judul: "Hari sahnya",
      ket: uraiTanggal(data.tanggal).pendek,
      className:
        "bg-[color:var(--w-ffc58a,#FFC58A)] text-[color:var(--w-3a1420,#3A1420)]",
      isi: <Jadwal data={data} />,
    },
    album.length > 0 && {
      id: "galeri",
      judul: "Rak album",
      ket: `${album.length} foto`,
      className: "bg-[color:var(--w-5b2438,#5B2438)]",
      isi: <RakAlbum foto={album} nyala={nyala} />,
    },
    ...bagianTambahan({ data, booth, nada: NADA }).map((b) => ({
      ...b,
      isi: (
        <>
          {b.isi}
          {b.warna?.length > 0 && <Nada warna={b.warna} />}
        </>
      ),
    })),
    {
      id: "ucapan",
      judul: "Titip doa",
      className: "bg-[color:var(--w-5b2438,#5B2438)]",
      isi: <KolomUcapan data={data} slug={slug} nada={NADA} />,
    },
    titipSuara && { id: "suara", judul: "Titip suara", langsung: titipSuara },
    data.amplop?.length > 0 && {
      id: "hadiah",
      judul: "Tanda kasih",
      isi: <DaftarHadiah data={data} />,
    },
  ].filter(Boolean);
  const isi = susunDaftar(semua, tema.susunan, susun);
  const lagu = [...isi, { id: "penutup", judul: "Sampai jumpa" }];

  return (
    <div
      ref={ref}
      className="relative bg-[color:var(--w-1e1020,#1E1020)] text-[color:var(--w-fff1e4,#FFF1E4)]"
    >
      <div className="overflow-x-clip">
        <Pembuka tema={tema} data={data} tamu={tamu} nyala={nyala} />
        {pemutar}
        <DaftarLagu lagu={lagu} aktif={aktif} nyala={nyala} />
        {adaKutipan(kutipan) && <Lirik kutipan={kutipan} />}
        {isi.map((b, i) =>
          b.langsung ? (
            <div
              key={b.id}
              id={b.id}
              data-lagu={b.judul}
              style={{ "--nomor": `"${i + 1}"` }}
              className="[&_h2]:font-extrabold! [&_h2]:tracking-[-0.04em] [&_h2]:text-[color:var(--w-fff1e4,#FFF1E4)]! [&_h2]:before:mr-3 [&_h2]:before:text-lg [&_h2]:before:tracking-normal [&_h2]:before:opacity-70 [&_h2]:before:content-(--nomor)"
            >
              <SatuBagian id={b.id} judul={b.judul}>
                {b.langsung}
              </SatuBagian>
            </div>
          ) : (
            <SatuBagian key={b.id} id={b.id}>
              <Lagu {...b} nomor={i + 1}>
                {b.isi}
              </Lagu>
            </SatuBagian>
          ),
        )}
        <section
          id="penutup"
          data-lagu="Sampai jumpa"
          className="px-6 pt-10 pb-34 text-center"
          style={{
            background:
              "linear-gradient(var(--w-1e1020,#1E1020), var(--w-5b2438,#5B2438))",
          }}
        >
          <Piringan
            foto={tema.foto}
            nyala={nyala}
            className="mx-auto w-[78%] max-w-78 shadow-[0_20px_50px_rgb(10_4_10/0.5)]"
          />
          <p className="mx-auto mt-10 max-w-[28ch] text-lg whitespace-pre-line text-balance">
            {susun.penutup ?? "Terima kasih sudah jadi bagian dari lagu kami."}
          </p>
          <p className="mt-3 leading-[1.1] font-extrabold tracking-[-0.045em] text-[color:var(--w-ffc58a,#FFC58A)]">
            <NamaBerdua data={data} maks={44} />
          </p>
          <a
            href="/"
            target="_top"
            className={`mt-9 inline-flex min-h-11 items-center rounded-full bg-white/10 px-5 font-semibold ${FOKUS_TERANG}`}
          >
            Dibuat dengan Reka
          </a>
        </section>
      </div>
      <Pemutar
        tema={tema}
        data={data}
        musik={musik}
        lagu={lagu}
        aktif={aktif}
        kemajuan={scrollYProgress}
        pakai={pakai}
      />
    </div>
  );
}
