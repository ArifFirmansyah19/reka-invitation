"use client";

import { CalendarPlus, MapPin, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { FOKUS, FOKUS_TERANG } from "@/components/landing/gaya";
import { disembunyikan, susunDaftar, tandaSusun } from "@/lib/susun";
import { uraiTanggal } from "@/lib/tanggal";
import SusunUtuh from "./FotoUtuh";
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
  tombol: "bg-[color:var(--w-2a3bd8,#2A3BD8)] text-white",
  garis: "border-[color:var(--w-12183a,#12183A)]/20",
  isian:
    "border-[color:var(--w-12183a,#12183A)]/35 bg-white text-[color:var(--w-12183a,#12183A)] placeholder:text-[color:var(--w-12183a,#12183A)]/65",
  redup: "text-[color:var(--w-12183a,#12183A)]/75",
  sorot: "text-[color:var(--w-2a3bd8,#2A3BD8)]",
  pilih:
    "has-checked:border-[color:var(--w-2a3bd8,#2A3BD8)] has-checked:bg-[color:var(--w-2a3bd8,#2A3BD8)] has-checked:text-white has-focus-visible:outline-[color:var(--w-2a3bd8,#2A3BD8)]",
  balon:
    "bg-[color:var(--w-dde2f5,#DDE2F5)] text-[color:var(--w-12183a,#12183A)]",
  fokus: FOKUS,
};
const BIRU = `${TOMBOL} bg-[color:var(--w-2a3bd8,#2A3BD8)] text-white ${FOKUS}`;
const PUCAT = `${TOMBOL} bg-[color:var(--w-dde2f5,#DDE2F5)] text-[color:var(--w-12183a,#12183A)] ${FOKUS}`;

// Pemutar yang menempel di atas layar. Gambarnya berganti mengikuti bagian yang
// sedang dibaca, dan garisnya berjalan sesuai guliran.
function Layar({ adegan, aktif, musik, wadah }) {
  const { scrollYProgress } = useScroll({
    target: wadah,
    offset: ["start start", "end end"],
  });
  const di = Math.max(
    0,
    adegan.findIndex((a) => a.id === aktif),
  );
  const { foto, judul } = adegan[di];
  return (
    <div className="sticky top-0 z-10 aspect-16/10 max-h-[38dvh] w-full overflow-clip bg-[color:var(--w-12183a,#12183A)] text-white shadow-[0_8px_24px_-8px_rgb(18_24_58/0.6)]">
      <AnimatePresence initial={false}>
        <motion.div
          key={di}
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: foto }}
          initial={{ opacity: 0, scale: 1 }}
          animate={{ opacity: 1, scale: 1.07 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 0.6 },
            scale: { duration: 12, ease: "linear" },
          }}
        />
      </AnimatePresence>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-[color:var(--w-0a0e26,#0A0E26)]/90 to-transparent to-62%"
      />
      <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
        <div className="flex items-end gap-3">
          <button
            type="button"
            data-musik
            aria-pressed={musik.nyala}
            aria-label={musik.nyala ? "Matikan musik" : "Putar musik"}
            onClick={musik.nyala ? musik.matikan : musik.cobaLagi}
            className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-[color:var(--w-2a3bd8,#2A3BD8)] ${FOKUS_TERANG}`}
          >
            {musik.nyala ? (
              <Pause aria-hidden="true" size={20} fill="currentColor" />
            ) : (
              <Play aria-hidden="true" size={20} fill="currentColor" />
            )}
          </button>
          <p className="min-w-0 flex-1 pb-0.5 leading-tight">
            <span className="block text-sm text-white/85 tabular-nums">
              Babak {di + 1} dari {adegan.length}
            </span>
            <strong className="block truncate text-lg">{judul}</strong>
          </p>
        </div>
        <div
          aria-hidden="true"
          className="mt-3 h-1.5 overflow-clip rounded-full bg-white/35"
        >
          <motion.div
            className="h-full origin-left bg-[color:var(--w-8c99ff,#8C99FF)]"
            style={{ scaleX: scrollYProgress }}
          />
        </div>
      </div>
    </div>
  );
}

function Perdana({ data }) {
  const sisa = useSisaWaktu(data);
  const lewat = sisa.every(([, n]) => n === 0);
  return (
    <div className="mt-7 rounded-2xl bg-[color:var(--w-12183a,#12183A)] px-5 pt-4.5 pb-5 text-white">
      <p className="font-semibold">
        {lewat ? "Sudah tayang. Terima kasih doanya!" : "Tayang perdana dalam"}
      </p>
      <div
        role="timer"
        aria-label="Hitung mundur"
        className="mt-3 grid grid-cols-4"
      >
        {sisa.map(([satuan, nilai]) => (
          <p key={satuan} className="text-[15px] leading-tight">
            <span className="block text-[36px] leading-none font-extrabold tracking-[-0.04em] text-[color:var(--w-c9d2ff,#C9D2FF)] tabular-nums">
              {String(nilai).padStart(2, "0")}
            </span>
            {satuan}
          </p>
        ))}
      </div>
    </div>
  );
}

function Babak({ id, judul, gelap, children }) {
  return (
    <section
      id={id}
      data-babak
      className={`scroll-mt-[min(62.5vw,38dvh)] px-5 py-12 sm:scroll-mt-[min(300px,38dvh)] ${gelap ? "bg-[color:var(--w-12183a,#12183A)] text-white" : ""}`}
    >
      <h2 className="mb-6 text-[30px] leading-[1.1] font-extrabold tracking-[-0.04em]">
        {judul}
      </h2>
      {children}
    </section>
  );
}

function Pemeran({ orang, foto, peran }) {
  return (
    <div>
      <div
        role="img"
        aria-label={`Foto ${orang.panggilan}`}
        className="aspect-3/4 rounded-2xl"
        style={{ background: foto }}
      />
      <p className="mt-3 text-sm font-semibold text-[color:var(--w-2a3bd8,#2A3BD8)]">
        {peran}
      </p>
      <h3 className="mt-0.5 text-xl leading-[1.15] font-extrabold tracking-[-0.02em] wrap-anywhere">
        <NamaLengkap nama={orang.lengkap} />
      </h3>
      {orang.keluarga && (
        <p className="mt-1.5 text-[15px] leading-snug">{orang.keluarga}</p>
      )}
      <Instagram
        nama={orang.instagram}
        className="text-[15px] wrap-anywhere text-[color:var(--w-2a3bd8,#2A3BD8)] no-underline!"
      />
    </div>
  );
}

function DaftarEpisode({ cerita, foto }) {
  return (
    <ol className="flex flex-col gap-8">
      {cerita.map((c, i) => (
        <motion.li
          key={i}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="relative aspect-16/10 w-[42%] shrink-0 overflow-clip rounded-xl"
              style={{ background: foto(i) }}
            >
              {c.waktu && (
                <span className="absolute right-1.5 bottom-1.5 max-w-[90%] truncate rounded-md bg-[color:var(--w-0a0e26,#0A0E26)]/85 px-2 py-0.5 text-sm font-bold text-white">
                  {c.waktu}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[15px] text-[color:var(--w-12183a,#12183A)]/75">
                Episode {i + 1}
              </p>
              <h3 className="text-xl leading-[1.15] font-extrabold tracking-[-0.02em]">
                {c.judul || c.waktu}
              </h3>
            </div>
          </div>
          {c.isi && <p className="mt-3">{c.isi}</p>}
        </motion.li>
      ))}
    </ol>
  );
}

function JadwalTayang({ data }) {
  return (
    <div className="flex flex-col gap-10">
      {kelompokAcara(data).map((k) => {
        const [hari, sisa] = uraiTanggal(k.tanggal).panjang.split(", ");
        return (
          <div key={k.kunci}>
            <p className="text-[32px] leading-[1.05] font-extrabold tracking-[-0.045em] text-[color:var(--w-c9d2ff,#C9D2FF)]">
              {hari},
              <br />
              {sisa}
            </p>
            <dl className="mt-5 flex flex-col gap-2.5">
              {k.acara.map((a, i) => (
                <div
                  key={i}
                  className="flex items-baseline justify-between gap-4 rounded-xl bg-white/12 px-4 py-3.5 text-lg"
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
                className={`${TOMBOL} bg-white text-[color:var(--w-12183a,#12183A)] ${FOKUS_TERANG}`}
              >
                <MapPin aria-hidden="true" size={19} />
                Buka peta
              </a>
              <a
                href={tautanKalender(data, k)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${TOMBOL} bg-white/15 ${FOKUS_TERANG}`}
              >
                <CalendarPlus aria-hidden="true" size={19} />
                Ingatkan aku
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Dipakai tema dengan susunan "tayang": undangannya halaman menonton, dengan
// pemutar yang menempel di atas dan tiap bagiannya satu babak
export default function Tayang({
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
  const [aktif, setAktif] = useState("");
  const [lihat, setLihat] = useState(null);
  const { wanita, pria, kutipan, cerita, susun = {} } = data;
  const tanda = tandaSusun(susun);
  const foto = pengambilFoto(tema);
  const album = semuaFoto(tema);

  useEffect(() => {
    const pantau = new IntersectionObserver(
      (masuk) => {
        const kena = masuk.find((m) => m.isIntersecting);
        if (kena) setAktif(kena.target.id);
      },
      { rootMargin: "-55% 0px -44% 0px" },
    );
    ref.current
      .querySelectorAll("[data-babak]")
      .forEach((el) => pantau.observe(el));
    return () => pantau.disconnect();
  }, [tanda]);

  const semua = [
    {
      id: "mempelai",
      judul: "Pemeran utama",
      isi: (
        <div className="grid grid-cols-2 gap-4">
          <Pemeran
            orang={wanita}
            foto={tema.mempelai[0] ?? foto(0)}
            peran="Mempelai wanita"
          />
          <Pemeran
            orang={pria}
            foto={tema.mempelai[1] ?? foto(1)}
            peran="Mempelai pria"
          />
        </div>
      ),
    },
    cerita.length > 0 && {
      id: "cerita",
      judul: "Episode sebelumnya",
      isi: <DaftarEpisode cerita={cerita} foto={foto} />,
    },
    {
      id: "acara",
      judul: "Jadwal tayang",
      gelap: true,
      isi: <JadwalTayang data={data} />,
    },
    album.length > 0 && {
      id: "galeri",
      judul: "Cuplikan",
      isi: (
        <SusunUtuh
          foto={album}
          jarak={10}
          gambarkan={(f, i, bentuk) => (
            <button
              key={i}
              type="button"
              aria-label={`Buka foto ${i + 1}`}
              onClick={() =>
                setLihat({ isi: album.map((x) => ({ foto: x })), awal: i })
              }
              className={`cursor-pointer rounded-xl ${FOKUS}`}
              style={{ ...bentuk, background: f }}
            />
          )}
        />
      ),
    },
    ...bagianTambahan({ data, booth, nada: NADA }).map((b) => ({
      ...b,
      isi: (
        <>
          {b.isi}
          {b.warna?.length > 0 && (
            <ul
              aria-label="Pilihan warna"
              className="mt-5 flex h-24 overflow-clip rounded-2xl"
            >
              {b.warna.map((w, i) => (
                <li
                  key={i}
                  aria-label={`Warna ${i + 1}`}
                  className="flex-1"
                  style={{ backgroundColor: w }}
                />
              ))}
            </ul>
          )}
        </>
      ),
    })),
    {
      id: "ucapan",
      judul: `${data.ucapan.filter((u) => u.pesan).length || "Tulis"} komentar`,
      isi: <KolomUcapan data={data} slug={slug} nada={NADA} />,
    },
    titipSuara && { id: "suara", judul: "Titip suara", langsung: titipSuara },
    data.amplop?.length > 0 && {
      id: "hadiah",
      judul: "Tanda kasih",
      isi: <DaftarHadiah data={data} />,
    },
  ].filter(Boolean);
  const babak = susunDaftar(semua, tema.susunan, susun);

  const adegan = [
    { id: "awal", judul: "Pembuka", foto: tema.foto },
    ...babak.map((b, i) => ({
      id: b.id,
      judul: b.judul,
      foto: album[(i + 1) % album.length] ?? foto(i),
    })),
    { id: "penutup", judul: "Sampai jumpa di lokasi", foto: tema.foto },
  ];

  return (
    <div
      ref={ref}
      className="relative bg-[color:var(--w-f4f6fb,#F4F6FB)] text-[color:var(--w-12183a,#12183A)]"
    >
      <Layar adegan={adegan} aktif={aktif} musik={musik} wadah={ref} />
      {pemutar}
      <section id="awal" data-babak className="px-5 pt-7 pb-6">
        <h1 className="leading-[1.06] font-extrabold tracking-[-0.045em]">
          <NamaBerdua data={data} maks={42} />
          <span className="block text-[min(42px,10.4vw)]">akhirnya nikah</span>
        </h1>
        <p className="mt-3 text-[color:var(--w-12183a,#12183A)]/80">
          Tayang perdana {uraiTanggal(data.tanggal).panjang}
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {!disembunyikan(susun, "ucapan") && (
            <button type="button" onClick={() => ke("ucapan")} className={BIRU}>
              Aku hadir
            </button>
          )}
          <button type="button" onClick={() => ke("acara")} className={PUCAT}>
            Lokasi
          </button>
        </div>
        <Perdana data={data} />
        <div className="mt-4 rounded-2xl bg-[color:var(--w-dde2f5,#DDE2F5)] px-5 py-4.5">
          <p>
            {susun.salam ?? "Halo"}{" "}
            <strong className="wrap-anywhere">{tamu}</strong>,{" "}
            <span
              className={susun.pembuka ? "mt-1 block whitespace-pre-line" : ""}
            >
              {susun.pembuka ??
                "kursimu sudah kami siapkan. Tonton dulu ceritanya, lalu datang langsung ke lokasi."}
            </span>
          </p>
          {adaKutipan(kutipan) && (
            <blockquote
              data-bagian="kutipan"
              className="mt-4 border-t border-[color:var(--w-12183a,#12183A)]/20 pt-4"
            >
              <AyatArab k={kutipan} />
              {pakaiArti(kutipan) && (
                <p className="text-xl leading-snug font-bold tracking-[-0.01em]">
                  {kutipan.teks}
                </p>
              )}
              {kutipan.sumber && (
                <footer className="mt-2">{kutipan.sumber}</footer>
              )}
            </blockquote>
          )}
        </div>
      </section>
      {babak.map((b) =>
        b.langsung ? (
          <div
            key={b.id}
            id={b.id}
            data-babak
            className="bg-[color:var(--w-12183a,#12183A)] text-white [&_h2]:text-[30px]! [&_h2]:font-extrabold! [&_h2]:tracking-[-0.04em] [&_h2]:text-white! [&_section]:px-5! [&_section]:py-12!"
          >
            <SatuBagian id={b.id} judul={b.judul}>
              {b.langsung}
            </SatuBagian>
          </div>
        ) : (
          <SatuBagian key={b.id} id={b.id}>
            <Babak {...b}>{b.isi}</Babak>
          </SatuBagian>
        ),
      )}
      <section
        id="penutup"
        data-babak
        className="bg-[color:var(--w-2a3bd8,#2A3BD8)] px-5 pt-18 pb-32 text-center text-white"
      >
        <p className="mx-auto max-w-[34ch] text-lg whitespace-pre-line">
          {susun.penutup ?? "Terima kasih sudah menonton sampai akhir."}
        </p>
        <p className="mt-3 leading-[1.08] font-extrabold tracking-[-0.045em]">
          <NamaBerdua data={data} maks={46} />
        </p>
        <a
          href="/"
          target="_top"
          className={`mt-9 inline-flex min-h-11 items-center rounded-full bg-white/18 px-5 font-semibold ${FOKUS_TERANG}`}
        >
          Dibuat dengan Reka
        </a>
      </section>
      {pakai && (
        <div className="sticky bottom-4 z-10 flex h-0 items-end justify-end px-4">
          {pakai}
        </div>
      )}
      <AnimatePresence>
        {lihat && <Penampil {...lihat} onTutup={() => setLihat(null)} />}
      </AnimatePresence>
    </div>
  );
}
