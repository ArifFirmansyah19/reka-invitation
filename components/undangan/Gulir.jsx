"use client";

import {
  CalendarPlus,
  ChevronUp,
  MapPin,
  MessageCircle,
  Navigation,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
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
  Hati,
  KolomUcapan,
  Letusan,
  TOMBOL,
  akunPasangan,
  bagianTambahan,
  ke,
  pengambilFoto,
  semuaFoto,
  ukuranNama,
  useHati,
} from "./Sosial";
import Susun, { useJudul } from "./Susun";
import AyatArab, { adaKutipan, pakaiArti } from "./AyatArab";
import NamaLengkap from "./NamaLengkap";

const NADA = {
  tombol:
    "bg-[color:var(--w-ffd23f,#FFD23F)] text-[color:var(--w-1b0f2b,#1B0F2B)]",
  garis: "border-white/25",
  isian: "border-white/25 bg-white/10 text-white placeholder:text-white/70",
  redup: "text-white/80",
  sorot: "text-[color:var(--w-ffd23f,#FFD23F)]",
  pilih:
    "has-checked:border-[color:var(--w-ffd23f,#FFD23F)] has-checked:bg-[color:var(--w-ffd23f,#FFD23F)] has-checked:text-[color:var(--w-1b0f2b,#1B0F2B)] has-focus-visible:outline-white",
  balon: "bg-[color:var(--w-6b3fa0,#6B3FA0)] text-white",
};
const KUNING = `${TOMBOL} [text-shadow:none] bg-[color:var(--w-ffd23f,#FFD23F)] text-[color:var(--w-1b0f2b,#1B0F2B)] ${FOKUS_TERANG}`;
const KACA = `${TOMBOL} bg-white/20 backdrop-blur-md ${FOKUS_TERANG}`;

// Tulisan tempel seperti di video: tiap barisnya punya alas sendiri
const Tempel = ({
  children,
  className = "",
  alas = "var(--w-ffd23f,#FFD23F)",
}) => (
  <span
    className={`rounded-lg box-decoration-clone px-2.5 py-1 font-extrabold [text-shadow:none] ${className}`}
    style={{
      backgroundColor: alas,
      color:
        alas === "var(--w-ffd23f,#FFD23F)"
          ? "var(--w-1b0f2b,#1B0F2B)"
          : "var(--w-ffffff,#FFFFFF)",
    }}
  >
    {children}
  </span>
);

// Satu tayangan satu layar. Fotonya mendekat pelan, garis di bawahnya berjalan
// selama ditonton, dan ketukan dua kali memunculkan hati.
function Tayangan({ foto, hati, id, label, polos, padat, children }) {
  const { suka, letusan, ketuk, tekan } = useHati();
  const ref = useRef(null);
  const RAIL = `grid min-h-13 w-13 cursor-pointer place-items-center text-[13px] leading-tight font-bold [filter:drop-shadow(0_1px_3px_rgb(0_0_0/0.55))] active:scale-90 transition-transform ${FOKUS_TERANG}`;
  return (
    <motion.section
      ref={ref}
      id={id}
      aria-label={label}
      onDoubleClick={ketuk}
      initial="jauh"
      whileInView="dekat"
      viewport={{ amount: 0.5 }}
      className="relative flex min-h-svh touch-manipulation snap-start flex-col justify-end overflow-clip select-none"
    >
      {foto ? (
        <>
          <motion.div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: foto }}
            variants={{ jauh: { scale: 1 }, dekat: { scale: 1.09 } }}
            transition={{ duration: 9, ease: "linear" }}
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 bg-linear-to-t ${padat ? "from-[color:var(--w-1b0f2b,#1B0F2B)] from-15% via-[color:var(--w-1b0f2b,#1B0F2B)]/75 via-70% to-[color:var(--w-1b0f2b,#1B0F2B)]/30" : "from-[color:var(--w-1b0f2b,#1B0F2B)] from-10% via-[color:var(--w-1b0f2b,#1B0F2B)]/55 via-38% to-transparent to-68%"}`}
          />
        </>
      ) : (
        polos
      )}
      <Letusan daftar={letusan} warna="var(--w-ffd23f,#FFD23F)" />
      {hati && (
        <div className="absolute right-2.5 bottom-34 z-10 grid gap-3">
          <button
            type="button"
            aria-pressed={suka}
            onClick={(e) => {
              const k = ref.current.getBoundingClientRect();
              const t = e.currentTarget.getBoundingClientRect();
              tekan(t.left - k.left + 26, t.top - k.top + 10);
            }}
            className={RAIL}
          >
            <Hati
              className={`size-9 transition-colors ${suka ? "text-[color:var(--w-ffd23f,#FFD23F)]" : ""}`}
            />
            Suka
          </button>
          <button type="button" onClick={() => ke("ucapan")} className={RAIL}>
            <MessageCircle
              aria-hidden="true"
              size={34}
              fill="currentColor"
              strokeWidth={1}
            />
            Ucapan
          </button>
          <button type="button" onClick={() => ke("acara")} className={RAIL}>
            <Navigation
              aria-hidden="true"
              size={31}
              fill="currentColor"
              strokeWidth={1}
            />
            Lokasi
          </button>
        </div>
      )}
      <div
        className={`relative px-5 pt-24 pb-26 [text-shadow:0_1px_8px_rgb(27_15_43/0.5)] ${hati ? "pr-19" : ""}`}
      >
        {children}
      </div>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1 bg-white/25"
      >
        <motion.span
          className="block h-full origin-left bg-[color:var(--w-ffd23f,#FFD23F)]"
          variants={{ jauh: { scaleX: 0 }, dekat: { scaleX: 1 } }}
          transition={{ duration: 9, ease: "linear" }}
        />
      </span>
    </motion.section>
  );
}

const Akun = ({ foto, nama }) => (
  <p className="mb-3 flex items-center gap-2.5 font-bold">
    <span
      aria-hidden="true"
      className="size-10 shrink-0 rounded-full border-2 border-white"
      style={{ background: foto }}
    />
    <span className="truncate">@{nama}</span>
  </p>
);

function Orang({ orang, foto, sapaan }) {
  return (
    <Tayangan foto={foto} hati label={sapaan}>
      <p>
        <Tempel className="text-[15px]">{sapaan}</Tempel>
      </p>
      <h2
        className={`mt-3 text-[38px] leading-[1.06] font-extrabold tracking-[-0.04em] text-balance`}
      >
        <NamaLengkap nama={orang.lengkap} />
      </h2>
      {orang.keluarga && <p className="mt-2.5 text-lg">{orang.keluarga}</p>}
      <Instagram nama={orang.instagram} className="no-underline!" />
    </Tayangan>
  );
}

function Mundur({ data }) {
  const sisa = useSisaWaktu(data);
  // Yang ditulis besar satuan terbesar yang belum habis: hari, lalu jam
  const di = sisa.findIndex(([, nilai]) => nilai > 0);
  const [satuan, nilai] = sisa[di] ?? [];
  const lain = di < 0 ? [] : sisa.slice(di + 1);
  return (
    <Tayangan
      label="Hitung mundur"
      polos={
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[color:var(--w-6b3fa0,#6B3FA0)]"
        >
          <span className="absolute -top-[12%] -right-[30%] aspect-square w-[95%] rounded-full bg-[color:var(--w-ffd23f,#FFD23F)]" />
          <span className="absolute -bottom-[14%] -left-[34%] aspect-square w-[88%] rounded-full bg-[color:var(--w-1b0f2b,#1B0F2B)]" />
        </div>
      }
    >
      <div role="timer">
        <p className="text-[min(48vw,220px)] leading-[0.8] font-extrabold tracking-[-0.08em] tabular-nums">
          {nilai ?? "Sah"}
        </p>
        <p className="mt-6 text-[34px] leading-none font-extrabold tracking-[-0.04em]">
          {satuan
            ? `${satuan.toLowerCase()} lagi kami sah`
            : "Terima kasih doanya"}
        </p>
        <p className="mt-5 text-xl font-semibold tabular-nums">
          {lain.map(([n, v]) => `${v} ${n.toLowerCase()}`).join(", ")}
        </p>
      </div>
      <a
        href={tautanKalender(data)}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-7 ${KUNING}`}
      >
        <CalendarPlus aria-hidden="true" size={20} />
        Ingatkan aku
      </a>
    </Tayangan>
  );
}

function Lokasi({ data, k, foto, id }) {
  return (
    <Tayangan foto={foto} id={id} label={`Acara di ${k.tempat.nama}`}>
      <p className="text-[27px] leading-[1.55]">
        <Tempel>{uraiTanggal(k.tanggal).panjang}</Tempel>
      </p>
      <dl className="mt-4 flex flex-col gap-2.5">
        {k.acara.map((a, i) => (
          <motion.div
            key={i}
            variants={{
              jauh: { opacity: 0, x: -30 },
              dekat: { opacity: 1, x: 0 },
            }}
            transition={{ duration: 0.5, delay: 0.25 + i * 0.12 }}
            className="flex items-baseline justify-between gap-4 rounded-xl bg-[color:var(--w-1b0f2b,#1B0F2B)]/75 px-4 py-3 text-lg backdrop-blur-md"
          >
            <dt className="font-extrabold">{a.nama}</dt>
            <dd className="shrink-0 tabular-nums">
              {a.mulai}
              {a.selesai && ` sampai ${a.selesai}`} {data.zona ?? "WIB"}
            </dd>
          </motion.div>
        ))}
      </dl>
      <p className="mt-5 flex gap-2 text-xl leading-snug font-extrabold">
        <MapPin
          aria-hidden="true"
          size={24}
          className="shrink-0 text-[color:var(--w-ffd23f,#FFD23F)]"
        />
        {k.tempat.nama}
      </p>
      {k.tempat.alamat && <p className="mt-1 pl-8">{k.tempat.alamat}</p>}
      <div className="mt-5 flex flex-wrap gap-2.5">
        <a
          href={tautanPeta(k.tempat)}
          target="_blank"
          rel="noopener noreferrer"
          className={KUNING}
        >
          Buka peta
        </a>
        <a
          href={tautanKalender(data, k)}
          target="_blank"
          rel="noopener noreferrer"
          className={KACA}
        >
          Simpan tanggal
        </a>
      </div>
    </Tayangan>
  );
}

// Foto digeser ke samping, satu layar satu foto
function GeserFoto({ foto }) {
  const [di, setDi] = useState(0);
  return (
    <section
      aria-label="Galeri foto"
      className="relative h-svh min-h-140 snap-start"
    >
      <ul
        onScroll={(e) =>
          setDi(
            Math.round(
              e.currentTarget.scrollLeft / e.currentTarget.clientWidth,
            ),
          )
        }
        className="flex h-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto"
      >
        {foto.map((f, i) => (
          <li
            key={i}
            role="img"
            aria-label={`Foto ${i + 1} dari ${foto.length}`}
            className="relative h-full w-full shrink-0 snap-center"
          >
            <IsiUtuh gambar={f} />
          </li>
        ))}
      </ul>
      <p className="absolute top-5 right-4 rounded-full bg-[color:var(--w-1b0f2b,#1B0F2B)]/70 px-3.5 py-1.5 font-bold tabular-nums">
        {di + 1}/{foto.length}
      </p>
      <p
        aria-hidden="true"
        className="absolute inset-x-0 bottom-24 flex justify-center gap-1.5"
      >
        {foto.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${i === di ? "w-6 bg-[color:var(--w-ffd23f,#FFD23F)]" : "w-1.5 bg-white/70"}`}
          />
        ))}
      </p>
    </section>
  );
}

// Lembar yang naik dari bawah, dipakai untuk bagian yang isinya panjang
const LEMBAR = "relative snap-start";
function Lembar({ id, judul, warna, children }) {
  const tulisan = useJudul(judul);
  return (
    <motion.section
      id={id}
      initial={{ y: 60 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      className="px-5 pt-4 pb-13"
      style={{ backgroundColor: warna }}
    >
      <h2 className="mt-8 mb-6 text-[32px] leading-[1.1] font-extrabold tracking-[-0.04em]">
        {tulisan}
      </h2>
      {children}
    </motion.section>
  );
}

// Dipakai tema dengan susunan "gulir": undangannya digulir seperti video
// pendek, satu layar satu momen
export default function Gulir({
  tema,
  data,
  tamu,
  slug,
  booth,
  pemutar,
  titipSuara,
}) {
  const { wanita, pria, kutipan, cerita, susun = {} } = data;
  const foto = pengambilFoto(tema);
  const album = semuaFoto(tema);
  const akun = akunPasangan(wanita.panggilan, pria.panggilan);
  const tagar =
    akun.length > 18 ? "#akhirnyasah" : `#${akun.replaceAll(".", "")}sah`;
  const panjang =
    wanita.panggilan.length > pria.panggilan.length
      ? wanita.panggilan
      : `& ${pria.panggilan}`;
  const nama = (maks) => (
    <span
      className="block leading-[0.98] font-extrabold tracking-[-0.05em]"
      style={{ fontSize: ukuranNama(panjang, maks, 118) }}
    >
      {wanita.panggilan}
      <br />
      &amp; {pria.panggilan}
    </span>
  );
  return (
    <div className="bg-[color:var(--w-1b0f2b,#1B0F2B)] text-white">
      <style>
        {
          "html{scroll-snap-type:y proximity}@media (prefers-reduced-motion:reduce){html{scroll-snap-type:none}}"
        }
      </style>
      <Tayangan foto={tema.foto} hati label="Pembuka">
        <Akun foto={tema.foto} nama={akun} />
        <h1>{nama(62)}</h1>
        <p className="mt-3.5 text-lg leading-snug">
          {susun.salam ?? "Halo"}{" "}
          <strong className="wrap-anywhere">{tamu}</strong>,{" "}
          <span
            className={susun.pembuka ? "mt-1 block whitespace-pre-line" : ""}
          >
            {susun.pembuka ?? "tonton sampai akhir ya."}
          </span>{" "}
          {uraiTanggal(data.tanggal).panjang}.
        </p>
        <p className="mt-1.5 font-bold wrap-anywhere text-[color:var(--w-ffd23f,#FFD23F)]">
          {tagar}
        </p>
        <p className="mt-5 flex items-center gap-2 font-semibold">
          <ChevronUp
            aria-hidden="true"
            size={24}
            className="motion-safe:animate-bounce"
          />
          Geser ke atas
        </p>
      </Tayangan>
      {pemutar}
      <Susun
        tema={tema}
        data={data}
        isi={{
          kutipan: adaKutipan(kutipan) && (
            <Tayangan foto={foto(0)} hati label="Kutipan">
              <blockquote>
                <AyatArab k={kutipan} />
                {pakaiArti(kutipan) && (
                  <p
                    className={`leading-[1.62] ${kutipan.teks.length > 150 ? "text-xl" : "text-[25px]"}`}
                  >
                    <Tempel>{kutipan.teks}</Tempel>
                  </p>
                )}
                {kutipan.sumber && (
                  <footer className="mt-4 text-lg font-semibold">
                    {kutipan.sumber}
                  </footer>
                )}
              </blockquote>
            </Tayangan>
          ),
          mempelai: (
            <>
              {" "}
              <Orang
                orang={wanita}
                foto={tema.mempelai[0] ?? foto(1)}
                sapaan="Mempelai wanita"
              />
              <Orang
                orang={pria}
                foto={tema.mempelai[1] ?? foto(2)}
                sapaan="Mempelai pria"
              />
            </>
          ),
          cerita: cerita.map((c, i) => (
            <Tayangan
              key={i}
              foto={foto(i + 3)}
              hati
              padat={c.isi.length > 220}
              label={`Cerita bagian ${i + 1}`}
            >
              <p className="flex flex-wrap items-center gap-2.5">
                <Tempel className="text-[15px]">
                  Bagian {i + 1} dari {cerita.length}
                </Tempel>
                <strong>{c.waktu}</strong>
              </p>
              <h2 className="mt-3 text-[min(32px,8vw)] leading-[1.08] font-extrabold tracking-[-0.04em] text-balance">
                {c.judul}
              </h2>
              <p
                className={`mt-2.5 ${c.isi.length > 220 ? "text-[15px] leading-normal" : "text-lg leading-snug"}`}
              >
                {c.isi}
              </p>
            </Tayangan>
          )),
          mundur: <Mundur data={data} />,
          acara: kelompokAcara(data).map((k, i) => (
            <Lokasi
              key={k.kunci}
              id={i ? undefined : "acara"}
              data={data}
              k={k}
              foto={foto(i)}
            />
          )),
          galeri: album.length > 0 && <GeserFoto foto={album} />,
          ...Object.fromEntries(
            bagianTambahan({ data, booth, nada: NADA }).map((b) => [
              b.id,
              <div key={b.id} className={LEMBAR}>
                {" "}
                <Lembar
                  id={b.id}
                  judul={b.judul}
                  warna={
                    b.id === "booth" ? "var(--w-6b3fa0,#6B3FA0)" : undefined
                  }
                >
                  {b.isi}
                  {b.warna?.length > 0 && (
                    <ul
                      aria-label="Pilihan warna"
                      className="mt-6 flex h-28 gap-2"
                    >
                      {b.warna.map((w, i) => (
                        <li
                          key={i}
                          aria-label={`Warna ${i + 1}`}
                          className="flex-1 rounded-2xl"
                          style={{ backgroundColor: w }}
                        />
                      ))}
                    </ul>
                  )}
                </Lembar>
              </div>,
            ]),
          ),
          ucapan: (
            <div className={LEMBAR}>
              {" "}
              <Lembar
                id="ucapan"
                judul="Tulis komentarmu"
                warna="var(--w-2a1a40,#2A1A40)"
              >
                <KolomUcapan data={data} slug={slug} nada={NADA} />
              </Lembar>
            </div>
          ),
          suara: titipSuara && (
            <div className={LEMBAR}>
              {" "}
              <div className="[&_h2]:text-[32px]! [&_h2]:font-extrabold! [&_h2]:tracking-[-0.04em] [&_h2]:text-white! [&_section]:px-5!">
                {titipSuara}
              </div>
            </div>
          ),
          hadiah: data.amplop?.length > 0 && (
            <div className={LEMBAR}>
              <Lembar
                id="hadiah"
                judul="Kirim hadiah"
                warna="var(--w-2a1a40,#2A1A40)"
              >
                <DaftarHadiah data={data} />
              </Lembar>
            </div>
          ),
        }}
      />
      <Tayangan foto={tema.foto} label="Penutup">
        <p className="text-lg whitespace-pre-line">
          {susun.penutup ?? "Terima kasih sudah menonton sampai habis."}
        </p>
        <p className="mt-2">{nama(56)}</p>
        <a
          href="/"
          target="_top"
          className={`mt-6 inline-flex min-h-11 items-center rounded-full bg-white/20 px-5 font-semibold backdrop-blur-md ${FOKUS_TERANG}`}
        >
          Dibuat dengan Reka
        </a>
      </Tayangan>
    </div>
  );
}
