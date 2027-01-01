"use client";

import { CalendarPlus, MapPin, MessageCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { FOKUS, FOKUS_TERANG } from "@/components/landing/gaya";
import { disembunyikan } from "@/lib/susun";
import { uraiTanggal } from "@/lib/tanggal";
import SusunUtuh, { IsiUtuh } from "./FotoUtuh";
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
  NamaBerdua,
  TOMBOL,
  akunPasangan,
  bagianTambahan,
  ke,
  pengambilFoto,
  semuaFoto,
  useHati,
} from "./Sosial";
import Susun, { useJudul } from "./Susun";
import AyatArab, { adaKutipan, pakaiArti } from "./AyatArab";
import NamaLengkap from "./NamaLengkap";

const NADA = {
  tombol: "bg-[color:var(--w-0b4f46,#0B4F46)] text-white",
  garis: "border-[color:var(--w-1d1b16,#1D1B16)]/20",
  isian:
    "border-[color:var(--w-1d1b16,#1D1B16)]/35 bg-white text-[color:var(--w-1d1b16,#1D1B16)] placeholder:text-[color:var(--w-1d1b16,#1D1B16)]/65",
  redup: "text-[color:var(--w-1d1b16,#1D1B16)]/70",
  sorot: "text-[color:var(--w-0b4f46,#0B4F46)]",
  pilih:
    "has-checked:border-[color:var(--w-0b4f46,#0B4F46)] has-checked:bg-[color:var(--w-0b4f46,#0B4F46)] has-checked:text-white has-focus-visible:outline-[color:var(--w-0b4f46,#0B4F46)]",
  balon:
    "bg-[color:var(--w-f6c445,#F6C445)] text-[color:var(--w-1d1b16,#1D1B16)]",
  fokus: FOKUS,
};
const HIJAU = `${TOMBOL} bg-[color:var(--w-0b4f46,#0B4F46)] text-white ${FOKUS}`;
const PUCAT = `${TOMBOL} bg-[color:var(--w-e6efea,#E6EFEA)] text-[color:var(--w-0b4f46,#0B4F46)] ${FOKUS}`;
// Cerita yang panjang diberi waktu baca lebih lama
const lama = (teks = "") => `${Math.max(6, teks.length / 13).toFixed(1)}s`;

// Penampil satu layar untuk sorotan dan foto. Pindah sendiri setelah garisnya
// penuh, atau ketuk sisi kiri dan kanan layar.
export function Penampil({ isi, awal, onTutup }) {
  const [di, setDi] = useState(awal);
  const [tahan, setTahan] = useState(false);
  const tutup = useRef(null);
  const geser = (n) => {
    if (di + n >= isi.length) return onTutup();
    setDi(Math.max(0, di + n));
  };
  useEffect(() => {
    const sebelum = document.activeElement;
    tutup.current.focus({ preventScroll: true });
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      sebelum?.focus?.({ preventScroll: true });
    };
  }, []);
  const { foto, waktu, judul, teks } = isi[di];
  const padat = teks?.length > 220;
  const SISI =
    "absolute inset-y-0 z-10 cursor-pointer -outline-offset-4 focus-visible:outline-3 focus-visible:outline-white";
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={judul || `Foto ${di + 1} dari ${isi.length}`}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.22 }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onTutup();
        if (e.key === "ArrowRight") geser(1);
        if (e.key === "ArrowLeft") geser(-1);
      }}
      onPointerDown={() => setTahan(true)}
      onPointerUp={() => setTahan(false)}
      onPointerCancel={() => setTahan(false)}
      className="fixed inset-y-0 right-0 z-40 w-full max-w-120 touch-manipulation overflow-clip bg-[color:var(--w-0b2622,#0B2622)] text-white select-none max-lg:inset-x-0 max-lg:mx-auto"
    >
      <motion.div
        key={di}
        aria-hidden="true"
        className="absolute inset-0"
        // Foto galeri tampil utuh, latar sorotan tetap memenuhi layar
        style={{ background: judul || teks ? foto : undefined }}
        initial={{ opacity: 0.4, scale: 1 }}
        animate={{ opacity: 1, scale: judul || teks ? 1.06 : 1 }}
        transition={{ opacity: { duration: 0.3 }, scale: { duration: 7 } }}
      >
        {!judul && !teks && <IsiUtuh gambar={foto} />}
      </motion.div>
      {judul && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-linear-to-t ${padat ? "from-[color:var(--w-0b2622,#0B2622)] from-20% via-[color:var(--w-0b2622,#0B2622)]/75 via-70% to-[color:var(--w-0b2622,#0B2622)]/35" : "from-[color:var(--w-0b2622,#0B2622)] from-15% via-[color:var(--w-0b2622,#0B2622)]/60 via-42% to-transparent to-72%"}`}
        />
      )}
      <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/55 to-transparent" />
      <div aria-hidden="true" className="absolute inset-x-3 top-3 flex gap-1.5">
        {isi.map((_, i) => (
          <span
            key={i}
            className="h-1 flex-1 overflow-clip rounded-full bg-white/40"
          >
            {i <= di && (
              <span
                key={`${di}-${i}`}
                onAnimationEnd={i === di ? () => geser(1) : undefined}
                className={`block h-full origin-left bg-white ${i === di ? "animate-penuh motion-reduce:animate-none" : ""}`}
                style={{
                  animationDuration: lama(teks),
                  animationPlayState: tahan ? "paused" : "running",
                }}
              />
            )}
          </span>
        ))}
      </div>
      <button
        type="button"
        aria-label="Sebelumnya"
        disabled={di === 0}
        onClick={() => geser(-1)}
        className={`${SISI} left-0 w-1/3`}
      />
      <button
        type="button"
        aria-label={di === isi.length - 1 ? "Selesai" : "Berikutnya"}
        onClick={() => geser(1)}
        className={`${SISI} right-0 w-2/3`}
      />
      <button
        ref={tutup}
        type="button"
        aria-label="Tutup"
        onClick={onTutup}
        className={`absolute top-7 right-3 z-20 grid size-11 cursor-pointer place-items-center rounded-full bg-black/35 ${FOKUS_TERANG}`}
      >
        <X aria-hidden="true" size={23} />
      </button>
      {judul && (
        <div className="absolute inset-x-0 bottom-0 px-6 pb-12">
          {waktu && (
            <p className="inline-block rounded-full bg-[color:var(--w-f6c445,#F6C445)] px-3.5 py-1 font-bold text-[color:var(--w-1d1b16,#1D1B16)]">
              {waktu}
            </p>
          )}
          <h2 className="mt-3.5 text-[min(34px,8.4vw)] leading-[1.06] font-extrabold tracking-[-0.04em] text-balance">
            {judul}
          </h2>
          <p className={`mt-3 leading-snug ${padat ? "text-base" : "text-lg"}`}>
            {teks}
          </p>
        </div>
      )}
    </motion.div>
  );
}

const Bulatan = ({ foto, className }) => (
  <span
    aria-hidden="true"
    className={`grid place-items-center rounded-full bg-[conic-gradient(from_210deg,var(--w-0f8a7a,#0F8A7A),var(--w-f6c445,#F6C445),var(--w-f08a5d,#F08A5D),var(--w-0f8a7a,#0F8A7A))] ${className}`}
  >
    <span
      className="size-[calc(100%-6px)] rounded-full border-[3px] border-white"
      style={{ background: foto }}
    />
  </span>
);

// Satu unggahan: kepala akun, isi, tombol, lalu keterangannya
function Unggahan({ id, akun, ikon, tempat, media, children }) {
  const { suka, letusan, ketuk, tekan } = useHati();
  const ref = useRef(null);
  const IKON = `grid size-12 cursor-pointer place-items-center rounded-full transition-transform active:scale-85 ${FOKUS}`;
  return (
    <article
      id={id}
      className="scroll-mt-2 border-t border-[color:var(--w-1d1b16,#1D1B16)]/12 pt-3"
    >
      <p className="flex items-center gap-2.5 px-4 pb-3 leading-tight">
        <Bulatan foto={ikon} className="size-10.5 shrink-0" />
        <span className="min-w-0">
          <strong className="block truncate">{akun}</strong>
          {tempat && <span className="block truncate text-sm">{tempat}</span>}
        </span>
      </p>
      <div
        ref={ref}
        onDoubleClick={ketuk}
        className="relative touch-manipulation overflow-clip select-none"
      >
        {media}
        <Letusan daftar={letusan} warna="var(--w-ffffff,#FFFFFF)" />
      </div>
      <div className="flex px-2 pt-1.5">
        <button
          type="button"
          aria-label="Suka"
          aria-pressed={suka}
          onClick={() => {
            const k = ref.current.getBoundingClientRect();
            tekan(k.width / 2, k.height / 2);
          }}
          className={`${IKON} ${suka ? "text-[color:var(--w-0f8a7a,#0F8A7A)]" : ""}`}
        >
          <Hati isi={suka} className="size-7" />
        </button>
        <button
          type="button"
          aria-label="Tulis ucapan"
          onClick={() => ke("ucapan")}
          className={IKON}
        >
          <MessageCircle aria-hidden="true" size={27} />
        </button>
        <button
          type="button"
          aria-label="Lihat lokasi"
          onClick={() => ke("acara")}
          className={IKON}
        >
          <MapPin aria-hidden="true" size={27} />
        </button>
      </div>
      <div className="px-4 pt-1 pb-8">{children}</div>
    </article>
  );
}

function PosterAcara({ data, k }) {
  const [hari, sisa] = uraiTanggal(k.tanggal).panjang.split(", ");
  const [angka, ...bulan] = sisa.split(" ");
  return (
    <div className="flex min-h-[118vw] flex-col justify-between bg-[color:var(--w-f6c445,#F6C445)] px-6 pt-7 pb-6 text-[color:var(--w-0b4f46,#0B4F46)] sm:min-h-140">
      <p className="text-2xl leading-tight font-extrabold tracking-[-0.02em]">
        {hari}
      </p>
      <p>
        <span className="-ml-2 block text-[min(58vw,280px)] leading-[0.78] font-extrabold tracking-[-0.08em] tabular-nums">
          {angka}
        </span>
        <span className="mt-6 block text-[30px] leading-none font-extrabold tracking-[-0.04em]">
          {bulan.join(" ")}
        </span>
      </p>
      <dl className="mt-7">
        {k.acara.map((a, i) => (
          <div
            key={i}
            className="flex items-baseline justify-between gap-4 border-t-2 border-[color:var(--w-0b4f46,#0B4F46)] py-3 text-lg"
          >
            <dt className="font-extrabold">{a.nama}</dt>
            <dd className="shrink-0 tabular-nums">
              {a.mulai}
              {a.selesai && ` sampai ${a.selesai}`} {data.zona ?? "WIB"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Mundur({ data }) {
  const sisa = useSisaWaktu(data);
  return (
    <div
      role="timer"
      aria-label="Hitung mundur"
      className="mx-4 mt-6 grid grid-cols-4 rounded-2xl bg-[color:var(--w-0b4f46,#0B4F46)] py-4 text-center text-white"
    >
      {sisa.map(([satuan, nilai]) => (
        <p key={satuan} className="text-[15px] leading-tight">
          <span className="mb-1 block text-[30px] leading-none font-extrabold tracking-[-0.04em] tabular-nums text-[color:var(--w-f6c445,#F6C445)]">
            {nilai}
          </span>
          {satuan}
        </p>
      ))}
    </div>
  );
}

function Blok({ id, judul, children }) {
  const tulisan = useJudul(judul);
  return (
    <section
      id={id}
      className="scroll-mt-2 border-t border-[color:var(--w-1d1b16,#1D1B16)]/12 px-4 pt-9 pb-11"
    >
      <h2 className="mb-5 text-[28px] leading-[1.1] font-extrabold tracking-[-0.04em] text-[color:var(--w-0b4f46,#0B4F46)]">
        {tulisan}
      </h2>
      {children}
    </section>
  );
}

// Dipakai tema dengan susunan "linimasa": undangannya adalah halaman akun
// berdua, tiap bagiannya satu unggahan, dan ceritanya jadi sorotan
export default function Linimasa({
  tema,
  data,
  tamu,
  slug,
  booth,
  pemutar,
  titipSuara,
}) {
  const [lihat, setLihat] = useState(null);
  const { wanita, pria, kutipan, cerita, susun = {} } = data;
  const foto = pengambilFoto(tema);
  const album = semuaFoto(tema);
  const akun = akunPasangan(wanita.panggilan, pria.panggilan);
  const sorotan = cerita.map((c, i) => ({
    foto: foto(i),
    waktu: c.waktu,
    judul: c.judul || c.waktu,
    teks: c.isi,
  }));
  const unggahan = { akun, ikon: tema.foto };
  return (
    <div className="bg-white text-[color:var(--w-1d1b16,#1D1B16)]">
      <header>
        <div
          aria-hidden="true"
          className="aspect-16/11"
          style={{ background: foto(1) }}
        />
        <div className="px-4">
          <div className="relative -mt-14 flex items-end justify-between gap-3">
            <Bulatan foto={tema.foto} className="size-28 bg-white" />
            <div className="flex gap-2 pb-1">
              <button
                type="button"
                onClick={() => ke("acara")}
                className={PUCAT}
              >
                Lokasi
              </button>
              {!disembunyikan(susun, "ucapan") && (
                <button
                  type="button"
                  onClick={() => ke("ucapan")}
                  className={HIJAU}
                >
                  Ucapan
                </button>
              )}
            </div>
          </div>
          <h1 className="mt-4 leading-[1.05] font-extrabold tracking-[-0.045em]">
            <NamaBerdua data={data} maks={42} />
          </h1>
          <p className="mt-1 truncate text-[color:var(--w-1d1b16,#1D1B16)]/70">
            @{akun}
          </p>
          <p className="mt-3.5 text-lg leading-snug">
            {susun.salam ?? "Halo"}{" "}
            <strong className="wrap-anywhere">{tamu}</strong>,{" "}
            <span
              className={susun.pembuka ? "mt-1 block whitespace-pre-line" : ""}
            >
              {susun.pembuka ?? "unggahan yang ini jangan dilewatkan."}
            </span>{" "}
            Kami menikah <strong>{uraiTanggal(data.tanggal).panjang}</strong>.
          </p>
        </div>
        <Mundur data={data} />
        {sorotan.length > 0 && (
          <nav data-bagian="cerita" aria-label="Cerita kami" className="mt-8">
            <p className="px-4 pb-3.5 font-bold">Ketuk, baca cerita kami</p>
            <ul className="flex [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-6">
              {sorotan.map((s, i) => (
                <li key={i} className="w-20 shrink-0">
                  <button
                    type="button"
                    onClick={() => setLihat({ isi: sorotan, awal: i })}
                    aria-label={`Buka cerita: ${s.judul}`}
                    className={`grid w-full cursor-pointer justify-items-center gap-1.5 rounded-xl text-[15px] font-semibold ${FOKUS}`}
                  >
                    <Bulatan foto={s.foto} className="size-19" />
                    <span className="w-full truncate text-center">
                      {s.waktu || s.judul}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>
      {pemutar}

      <Susun
        tema={tema}
        data={data}
        isi={{
          mempelai: [
            [wanita, tema.mempelai[0] ?? foto(2), "Mempelai wanita"],
            [pria, tema.mempelai[1] ?? foto(3), "Mempelai pria"],
          ].map(([orang, gambar, sapaan]) => (
            <Unggahan
              key={sapaan}
              {...unggahan}
              tempat={sapaan}
              media={
                <div
                  role="img"
                  aria-label={`Foto ${orang.panggilan}`}
                  className="aspect-4/5"
                  style={{ background: gambar }}
                />
              }
            >
              <h2 className="text-2xl leading-[1.15] font-extrabold tracking-[-0.03em] text-balance">
                <NamaLengkap nama={orang.lengkap} />
              </h2>
              {orang.keluarga && <p className="mt-1.5">{orang.keluarga}</p>}
              <Instagram
                nama={orang.instagram}
                className="text-[color:var(--w-0b4f46,#0B4F46)] no-underline!"
              />
            </Unggahan>
          )),
          acara: kelompokAcara(data).map((k, i) => (
            <Unggahan
              key={k.kunci}
              id={i ? undefined : "acara"}
              {...unggahan}
              tempat={k.tempat.nama}
              media={<PosterAcara data={data} k={k} />}
            >
              <p className="text-xl leading-snug font-extrabold">
                {k.tempat.nama}
              </p>
              {k.tempat.alamat && <p className="mt-1">{k.tempat.alamat}</p>}
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={tautanPeta(k.tempat)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={HIJAU}
                >
                  Buka peta
                </a>
                <a
                  href={tautanKalender(data, k)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={PUCAT}
                >
                  <CalendarPlus aria-hidden="true" size={19} />
                  Simpan
                </a>
              </div>
            </Unggahan>
          )),
          kutipan: adaKutipan(kutipan) && (
            <Unggahan
              {...unggahan}
              media={
                <blockquote className="grid min-h-[100vw] content-center bg-[color:var(--w-f08a5d,#F08A5D)] px-7 py-12 text-[color:var(--w-1d1b16,#1D1B16)] sm:min-h-120">
                  <AyatArab k={kutipan} className="pr-8" />
                  {pakaiArti(kutipan) && (
                    <p
                      className={`leading-[1.2] font-extrabold tracking-[-0.035em] text-balance ${kutipan.teks.length > 170 ? "text-2xl" : "text-[32px]"}`}
                    >
                      {kutipan.teks}
                    </p>
                  )}
                </blockquote>
              }
            >
              <p className="text-lg font-semibold">{kutipan.sumber || akun}</p>
            </Unggahan>
          ),
          galeri: album.length > 0 && (
            <section
              aria-label="Galeri foto"
              className="border-t border-[color:var(--w-1d1b16,#1D1B16)]/12 pt-0.5"
            >
              <SusunUtuh
                foto={album}
                jarak={2}
                gambarkan={(f, i, bentuk) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Buka foto ${i + 1}`}
                    onClick={() =>
                      setLihat({
                        isi: album.map((x) => ({ foto: x })),
                        awal: i,
                      })
                    }
                    className="cursor-pointer -outline-offset-4 focus-visible:outline-3 focus-visible:outline-white"
                    style={{ ...bentuk, background: f }}
                  />
                )}
              />
            </section>
          ),
          ucapan: (
            <Blok id="ucapan" judul="Tulis ucapan">
              <KolomUcapan data={data} slug={slug} nada={NADA} />
            </Blok>
          ),
          suara: titipSuara && (
            <div className="bg-[color:var(--w-0b4f46,#0B4F46)] text-white [&_h2]:text-[28px]! [&_h2]:font-extrabold! [&_h2]:tracking-[-0.04em] [&_section]:px-4! [&_section]:py-11!">
              {titipSuara}
            </div>
          ),
          ...Object.fromEntries(
            bagianTambahan({ data, booth, nada: NADA }).map((b) => [
              b.id,
              <Blok key={b.id} id={b.id} judul={b.judul}>
                {b.isi}
                {b.warna?.length > 0 && (
                  <ul aria-label="Pilihan warna" className="mt-5 flex gap-3">
                    {b.warna.map((w, i) => (
                      <li
                        key={i}
                        aria-label={`Warna ${i + 1}`}
                        className="aspect-square max-w-19 flex-1 rounded-full border border-[color:var(--w-1d1b16,#1D1B16)]/15"
                        style={{ backgroundColor: w }}
                      />
                    ))}
                  </ul>
                )}
              </Blok>,
            ]),
          ),
          hadiah: data.amplop?.length > 0 && (
            <Blok id="hadiah" judul="Tanda kasih">
              <DaftarHadiah data={data} />
            </Blok>
          ),
        }}
      />
      <footer className="bg-[color:var(--w-0b4f46,#0B4F46)] px-6 pt-16 pb-32 text-center text-white">
        <Bulatan foto={tema.foto} className="mx-auto size-30" />
        <p className="mx-auto mt-6 max-w-[28ch] text-lg whitespace-pre-line text-balance">
          {susun.penutup ?? "Terima kasih sudah mengikuti cerita kami."}
        </p>
        <p className="mt-2 leading-[1.1] font-extrabold tracking-[-0.045em] text-[color:var(--w-f6c445,#F6C445)]">
          <NamaBerdua data={data} maks={42} />
        </p>
        <a
          href="/"
          target="_top"
          className={`mt-8 inline-flex min-h-11 items-center rounded-full bg-white/15 px-5 font-semibold ${FOKUS_TERANG}`}
        >
          Dibuat dengan Reka
        </a>
      </footer>
      <AnimatePresence>
        {lihat && <Penampil {...lihat} onTutup={() => setLihat(null)} />}
      </AnimatePresence>
    </div>
  );
}
