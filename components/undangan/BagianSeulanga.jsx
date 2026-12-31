"use client";

import { daftarSiaran } from "@/lib/siaran";
import TombolSiaran from "./TombolSiaran";
import { IKON } from "@/lib/ikon";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { Lambang } from "@/components/landing/Logo";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { tautanWhatsApp } from "@/lib/kontak";
import { useUcapan } from "./Bagian";
import { Luruh, Sudut } from "./Rumoh";
import GambarTema from "./GambarTema";
import { useJudul } from "./Susun";
import gaya from "./Rumoh.module.css";

// Bilah wajik, sama dengan ukiran di tepi bingkai fotonya
export function Bilah() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 12"
      className="mx-auto w-45"
      fill="var(--w-c9a566,#C9A566)"
    >
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={i ? "M0-3.6L3.6 0 0 3.6-3.6 0z" : "M0-6L6 0 0 6-6 0z"}
          transform={`translate(${90 + i * 16} 6)`}
          opacity={1 - Math.abs(i) * 0.2}
        />
      ))}
      <path d="M0 5.5h32v1H0zM148 5.5h32v1h-32z" opacity=".45" />
    </svg>
  );
}

// Latar satu halaman. Peralihannya sengaja dibuat berbeda-beda supaya tidak
// monoton: bunga di sudut, awan beriring, bunga menjuntai, lalu tirai.
export function Taman({ sudut, children }) {
  return (
    <div aria-hidden="true" className={gaya.taman}>
      <div className={gaya.latar} />
      {children}
      {sudut && <Sudut letak={sudut} />}
    </div>
  );
}

// Muncul pelan saat digulir sampai ke bagiannya
export const muncul = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 1.1, delay, ease: [0.2, 0.8, 0.2, 1] },
});

const TOMBOL = `inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg px-6 font-bold ${FOKUS_TERANG}`;
const EMAS = `${TOMBOL} bg-[color:var(--w-cdb080,#CDB080)] text-[color:var(--w-1f120c,#1F120C)]`;
const GARIS = `${TOMBOL} border-[1.5px] border-[color:var(--w-cdb080,#CDB080)]/60 text-[color:var(--w-f3e6cb,#F3E6CB)]`;

export function Judul({ tema, children }) {
  const judul = useJudul(children);
  return (
    <motion.h2
      {...muncul()}
      className="relative text-center text-[48px] leading-none text-balance"
      style={{ fontFamily: tema.font, color: tema.aksen }}
    >
      {judul}
    </motion.h2>
  );
}

const Seulanga = ({ className }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/tema/seulanga/bunga.svg" alt="" className={className} />
);

export function Undang({ tema, data }) {
  if (!data.turut?.length) return null;
  return (
    <section className="px-6 py-12 text-center">
      <Judul tema={tema}>Turut mengundang</Judul>
      <ul className="mt-7 flex flex-col gap-2.5 font-[family-name:var(--font-garamond)] text-[23px] leading-tight font-semibold text-[color:var(--w-f3e6cb,#F3E6CB)]">
        {data.turut.map((nama, i) => (
          <motion.li
            key={i}
            {...muncul(Math.min(i, 6) * 0.12)}
            className="text-balance"
          >
            {nama}
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

// Contoh warna sebagai kain yang tergantung di lengkung pintu
export function WarnaBusana({ tema, data }) {
  const { catatan, warna = [] } = data.busana ?? {};
  if (!catatan && !warna.length) return null;
  return (
    <section className="px-6 py-12 text-center">
      <Judul tema={tema}>Warna busana</Judul>
      {catatan && (
        <p className="mx-auto mt-4 max-w-[32ch] text-balance">{catatan}</p>
      )}
      {warna.length > 0 && (
        <ul
          className="mt-8 flex flex-wrap justify-center gap-3"
          aria-label="Pilihan warna"
        >
          {warna.map((w, i) => (
            <motion.li
              key={i}
              aria-label={`Warna ${i + 1}`}
              className={`relative h-28 w-[21%] max-w-20 bg-[color:var(--w-c9a566,#C9A566)] ${gaya.lubangpintu}`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 1.1,
                delay: i * 0.14,
                ease: [0.2, 0.8, 0.2, 1],
              }}
            >
              <span
                className={`absolute inset-[2px] ${gaya.lubangpintu} ${gaya.kain}`}
                style={{ backgroundColor: w }}
              />
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Perjalanan berdua: sulurnya tumbuh ke bawah dari bunga ke bunga
export function Kisah({ tema, data }) {
  if (!data.cerita.length) return null;
  return (
    <section className="relative overflow-clip px-6 pt-12 pb-4">
      <Taman />
      <Judul tema={tema}>Love Story</Judul>
      <ol className="relative mt-8">
        {data.cerita.map((c, i) => (
          <motion.li
            key={i}
            className="relative pb-10 pl-16"
            initial="kuncup"
            whileInView="tumbuh"
            viewport={{ once: true, amount: 0.3 }}
          >
            {/* Sulurnya berulang, jadi tidak melar kalau ceritanya panjang */}
            <motion.div
              aria-hidden="true"
              className={`absolute top-9 bottom-0 left-0 w-10 bg-[url(/tema/seulanga/sulur.svg)] bg-repeat-y ${i === data.cerita.length - 1 ? "[mask-image:linear-gradient(#000_40%,transparent)]" : ""}`}
              variants={{
                kuncup: { clipPath: "inset(0% 0% 100% 0%)" },
                tumbuh: { clipPath: "inset(0% 0% 0% 0%)" },
              }}
              transition={{ duration: 2.2, delay: 0.3, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute top-0 left-0"
              initial={{ opacity: 0, scale: 0.2, rotate: -90 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true, amount: 0.8 }}
              transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <Seulanga className="size-10" />
            </motion.div>
            <motion.div {...muncul(0.15)}>
              <p className="font-[family-name:var(--font-garamond)] text-[30px] leading-[1.25] font-semibold text-[color:var(--w-e6cb95,#E6CB95)] lining-nums">
                {c.waktu}
              </p>
              <h3 className="text-lg font-bold">{c.judul}</h3>
              <p className="mt-1.5 whitespace-pre-line">{c.isi}</p>
            </motion.div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

export function AjakFoto({ tema, href }) {
  return (
    <section
      className={`relative overflow-clip px-6 pt-36 pb-20 text-center ${gaya.panggung}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <GambarTema
        src="/tema/seulanga/lambai.webp"
        alt=""
        className={gaya.lambai}
      />
      <Judul tema={tema}>Foto bareng yuk</Judul>
      <p className="mx-auto mt-4 max-w-[30ch] text-balance">
        Bergaya di RekaBooth dari HP kamu. Fotonya langsung sampai ke kami.
      </p>
      <a href={href} className={`mt-7 ${EMAS}`}>
        Buka RekaBooth
      </a>
    </section>
  );
}

const ISIAN = `min-h-12 w-full rounded-lg border-[1.5px] border-[color:var(--w-cdb080,#CDB080)]/45 bg-[color:var(--w-2a1911,#2A1911)] px-3.5 py-2.5 font-normal text-[color:var(--w-fbf1df,#FBF1DF)] ${FOKUS_TERANG}`;
const AWAL = 5;

// Satu gelembung percakapan. Kiriman tamu sendiri ada di kanan.
function Gelembung({ nama, pesan, sendiri, urutan }) {
  return (
    <motion.li
      className={`flex items-end gap-2.5 ${sendiri ? "flex-row-reverse" : ""}`}
      initial={{ opacity: 0, y: 16, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: 0.55,
        delay: urutan * 0.12,
        ease: [0.2, 0.8, 0.2, 1],
      }}
    >
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-[color:var(--w-5a2a2c,#5A2A2C)] font-bold text-[color:var(--w-f6e3b4,#F6E3B4)]"
      >
        {nama.trim().charAt(0).toUpperCase()}
      </span>
      <div
        className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 wrap-anywhere ${sendiri ? "rounded-br-sm bg-[color:var(--w-cdb080,#CDB080)] text-[color:var(--w-1f120c,#1F120C)]" : "rounded-bl-sm bg-[color:var(--w-38231a,#38231A)] text-[color:var(--w-fbf1df,#FBF1DF)]"}`}
      >
        <p
          className={`text-[15px] font-bold ${sendiri ? "" : "text-[color:var(--w-e6cb95,#E6CB95)]"}`}
        >
          {nama}
        </p>
        <p>{pesan}</p>
      </div>
    </motion.li>
  );
}

// Ucapan, doa, dan kehadiran seperti ruang obrolan, dibagi per halaman supaya
// tidak memanjang. "Baca selengkapnya" mengganti isinya dengan ucapan yang lebih
// lama, "Sembunyikan" kembali ke ucapan terbaru.
export function Buku({ tema, data, slug }) {
  const { daftar, status, mengirim, kirim } = useUcapan(data, slug);
  const [halaman, setHalaman] = useState(0);
  const kotak = useRef(null);
  const kiriman = daftar.length - data.ucapan.length;
  const isi = daftar
    .map((u, i) => ({ ...u, kunci: daftar.length - i, sendiri: i < kiriman }))
    .filter((u) => u.pesan);
  const mulai = halaman * AWAL;
  const tampil = isi.slice(mulai, mulai + AWAL).reverse();
  const sisa = isi.length - mulai - tampil.length;
  // Tinggi isinya berubah, jadi pembaca dibawa lagi ke atas kotaknya
  const pindah = (ke) => {
    setHalaman(ke);
    kotak.current.focus({ preventScroll: true });
    kotak.current.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };
  return (
    <section
      aria-label="Ucapan, doa, dan kehadiran"
      className="relative overflow-clip px-4 pt-12 pb-8"
    >
      <Taman>
        <Luruh jumlah={5} lambat={2} />
      </Taman>
      <Judul tema={tema}>Wishes</Judul>
      <p className="relative mt-3 text-center">Ucapan, doa, dan kehadiran</p>
      <div
        ref={kotak}
        tabIndex={-1}
        className="relative mt-8 scroll-mt-4 overflow-clip rounded-2xl border border-[color:var(--w-cdb080,#CDB080)]/30 bg-[color:var(--w-170d09,#170D09)] outline-none"
      >
        <div className="flex items-center gap-3 border-b border-[color:var(--w-cdb080,#CDB080)]/25 bg-[color:var(--w-2a1911,#2A1911)] px-4 py-3">
          <span
            aria-hidden="true"
            className="size-11 shrink-0 rounded-full border border-[color:var(--w-cdb080,#CDB080)]/60"
            style={{ background: tema.foto }}
          />
          <p className="min-w-0 leading-tight">
            <strong className="block truncate text-lg">
              {data.wanita.panggilan} &amp; {data.pria.panggilan}
            </strong>
            <span className="text-[15px]">
              {isi.length ? `${isi.length} ucapan` : "Jadi yang pertama"}
            </span>
          </p>
        </div>
        {isi.length > 0 && (
          <div className="px-3.5 py-5">
            <ul className="flex flex-col gap-3.5">
              {tampil.map((u, i) => (
                <Gelembung
                  key={u.kunci}
                  nama={u.nama}
                  pesan={u.pesan}
                  sendiri={u.sendiri}
                  urutan={u.sendiri ? 0 : i % AWAL}
                />
              ))}
            </ul>
            {(halaman > 0 || sisa > 0) && (
              <div className="mt-5 flex flex-wrap justify-center gap-2 text-[15px] whitespace-nowrap">
                {halaman > 0 && (
                  <button
                    type="button"
                    onClick={() => pindah(0)}
                    className={`min-h-11 cursor-pointer rounded-full border border-[color:var(--w-cdb080,#CDB080)]/45 px-3.5 font-semibold text-[color:var(--w-e6cb95,#E6CB95)] ${FOKUS_TERANG}`}
                  >
                    Sembunyikan
                  </button>
                )}
                {sisa > 0 && (
                  <button
                    type="button"
                    onClick={() => pindah(halaman + 1)}
                    className={`min-h-11 cursor-pointer rounded-full bg-[color:var(--w-2a1911,#2A1911)] px-3.5 font-semibold text-[color:var(--w-e6cb95,#E6CB95)] ${FOKUS_TERANG}`}
                  >
                    {halaman > 0 ? "Selengkapnya" : "Baca selengkapnya"} ({sisa}
                    )
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        <form
          onSubmit={(e) => {
            // Ucapan yang baru dikirim ada di halaman pertama
            setHalaman(0);
            return kirim(e);
          }}
          className="flex flex-col gap-3 border-t border-[color:var(--w-cdb080,#CDB080)]/25 bg-[color:var(--w-2a1911,#2A1911)] px-3.5 py-4"
        >
          <label>
            <span className="sr-only">Nama</span>
            <input
              name="nama"
              required
              maxLength={40}
              autoComplete="name"
              placeholder="Nama kamu"
              className={ISIAN}
            />
          </label>
          <fieldset>
            <legend className="sr-only">Kehadiran</legend>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                ["ya", "Hadir"],
                ["tidak", "Belum bisa"],
              ].map(([nilai, label]) => (
                <label
                  key={nilai}
                  className="flex min-h-12 cursor-pointer items-center justify-center rounded-lg border-[1.5px] border-[color:var(--w-cdb080,#CDB080)]/45 font-semibold transition-colors has-checked:border-[color:var(--w-cdb080,#CDB080)] has-checked:bg-[color:var(--w-cdb080,#CDB080)] has-checked:text-[color:var(--w-1f120c,#1F120C)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white"
                >
                  <input
                    type="radio"
                    name="hadir"
                    value={nilai}
                    defaultChecked={nilai === "ya"}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex items-end gap-2.5">
            <label className="flex-1">
              <span className="sr-only">Ucapan dan doa</span>
              <textarea
                name="pesan"
                rows={2}
                maxLength={300}
                placeholder="Tulis ucapan dan doa"
                className={`block resize-none ${ISIAN}`}
              />
            </label>
            <button
              type="submit"
              disabled={mengirim}
              aria-label={mengirim ? "Mengirim" : "Kirim ucapan"}
              className={`grid size-13 shrink-0 cursor-pointer place-items-center rounded-full bg-[color:var(--w-cdb080,#CDB080)] text-[color:var(--w-1f120c,#1F120C)] active:scale-95 disabled:opacity-60 ${FOKUS_TERANG}`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              >
                <path d="M3.500 11.500L20.500 4l-5 16.500-4-7z M11.500 13.500l9-9.500" />
              </svg>
            </button>
          </div>
          <p aria-live="polite" className="font-semibold empty:hidden">
            {status}
          </p>
          {!slug && (
            <p className="text-[15px]">
              Ini demo, jadi jawabanmu tidak disimpan.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

export function Siaran({ tema, data }) {
  if (!daftarSiaran(data.siaran).length) return null;
  return (
    <section className="px-6 py-12 text-center">
      <Judul tema={tema}>Belum bisa datang?</Judul>
      <p className="mx-auto mt-4 max-w-[30ch] text-balance">
        Ikuti acaranya dari rumah lewat siaran langsung.
      </p>
      <TombolSiaran siaran={data.siaran} className={`mt-6 ${GARIS}`} />
    </section>
  );
}

// Ikon sederhana gambar sendiri, bukan logo resmi tiap aplikasi

// Satu baris saja: logo dan alamat di kiri, ikon di kanan. Ikon yang akunnya
// belum diisi di Pengaturan tetap terlihat, tapi belum bisa ditekan.
export function HubungiReka({ kontak }) {
  const { situs, whatsapp, instagram, tiktok } = kontak ?? {};
  const akun = [
    ["instagram", "Instagram", instagram],
    ["whatsapp", "WhatsApp admin", tautanWhatsApp(whatsapp)],
    ["tiktok", "TikTok", tiktok],
  ];
  return (
    <footer className="flex items-center gap-2.5 border-t border-[color:var(--w-cdb080,#CDB080)]/20 px-4 py-1.5">
      <Lambang className="size-7 shrink-0" />
      <p className="min-w-0 flex-1 text-[13px] leading-snug">
        <strong className="block text-sm">Hubungi kami</strong>
        {situs && (
          <a
            href={situs}
            target="_blank"
            rel="noopener noreferrer"
            className={`block truncate ${FOKUS_TERANG}`}
          >
            {new URL(situs).host}
          </a>
        )}
      </p>
      <ul className="flex shrink-0">
        {akun.map(([ikon, nama, tautan]) => {
          const Wadah = tautan ? "a" : "span";
          return (
            <li key={ikon}>
              <Wadah
                {...(tautan
                  ? {
                      href: tautan,
                      target: "_blank",
                      rel: "noopener noreferrer",
                      "aria-label": nama,
                    }
                  : { "aria-hidden": true })}
                className={`grid size-11 place-items-center ${FOKUS_TERANG}`}
              >
                <span className="grid size-8 place-items-center rounded-full bg-[color:var(--w-cdb080,#CDB080)] text-[color:var(--w-1f120c,#1F120C)]">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={IKON[ikon]} />
                  </svg>
                </span>
              </Wadah>
            </li>
          );
        })}
      </ul>
    </footer>
  );
}
