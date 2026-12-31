"use client";

import { Check, ChevronDown, Copy } from "lucide-react";
import { motion } from "motion/react";
import { createContext, useContext, useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { cariBank, logoBank } from "@/lib/bank";

// Alamat logo resmi tiap bank, sesuai yang diunggah di Pengaturan
export const LogoResmi = createContext({});

const LAIN = {
  terang: "var(--w-6b2a2e,#6B2A2E)",
  gelap: "var(--w-2a1012,#2A1012)",
};

// Nomor yang ditulis rapat dikelompokkan empat-empat supaya mudah dibaca
const berjarak = (nomor) =>
  /^\d+$/.test(nomor) ? nomor.replace(/\d{4}(?=\d)/g, "$& ") : nomor;

const Cip = () => (
  <svg aria-hidden="true" viewBox="0 0 44 32" className="h-6.5 w-9">
    <rect width="44" height="32" rx="6" fill="#E3C98F" />
    <path
      d="M0 11h14v10H0M44 11H30v10h14M14 0v32M30 0v32"
      fill="none"
      stroke="#9A7A40"
      strokeWidth="1.3"
    />
  </svg>
);

function Kepala({ nama }) {
  const logo = logoBank(useContext(LogoResmi), nama);
  return logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logo}
      alt={nama}
      className="h-9 max-w-34 rounded-lg bg-white object-contain px-2.5 py-1.5"
    />
  ) : (
    <span className="truncate text-[19px] font-bold tracking-[-0.01em]">
      {nama}
    </span>
  );
}

// Lengkung cahaya di permukaan kartu, supaya tidak rata seperti kotak biasa
const Kilau = () => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute -top-24 -right-20 size-64 rounded-full border-[34px] border-white/7"
  />
);

// Satu kartu untuk satu rekening. Kalau kartunya banyak, yang tertutup hanya
// memperlihatkan nama banknya, seperti isi dompet.
function Kartu({ a, lipat, buka, onBuka, ukiran, namaKelas }) {
  const [kabar, setKabar] = useState("");
  const c = cariBank(a.bank) ?? LAIN;
  const kepala = <Kepala nama={a.bank} />;
  const KEPALA = "flex h-16 w-full items-center justify-between gap-3 px-5";
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(a.nomor.replace(/[\s-]/g, ""));
      setKabar("Disalin");
    } catch {
      setKabar("Belum tersalin. Tekan lama nomornya untuk menyalin.");
    }
    setTimeout(setKabar, 3000, "");
  };
  const disalin = kabar === "Disalin";
  return (
    <div
      className={`relative overflow-clip rounded-2xl text-left text-white ${ukiran ?? "bg-[linear-gradient(140deg,var(--terang),var(--gelap)_88%)] shadow-[0_10px_24px_rgb(0_0_0/0.24),inset_0_0_0_1px_rgb(255_255_255/0.16)]"}`}
      style={{ "--terang": c.terang, "--gelap": c.gelap }}
    >
      {!ukiran && <Kilau />}
      {lipat ? (
        <button
          type="button"
          aria-expanded={buka}
          onClick={onBuka}
          className={`relative cursor-pointer text-left -outline-offset-4 focus-visible:outline-3 focus-visible:outline-white ${KEPALA}`}
        >
          {kepala}
          <ChevronDown
            aria-hidden="true"
            size={22}
            className={`shrink-0 transition-transform duration-500 ${buka ? "rotate-180" : ""}`}
          />
        </button>
      ) : (
        <div className={`relative ${KEPALA}`}>{kepala}</div>
      )}
      <div
        inert={!buka}
        className={`relative grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${buka ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="min-h-0 overflow-clip">
          <div className="px-5 pt-2 pb-5">
            {c.dompet || c.jenis === "lain" ? (
              <p className="text-sm text-white/80">
                {c.dompet ? "Nomor HP" : "Akun"}
              </p>
            ) : (
              <Cip />
            )}
            <p
              className={`text-[21px] leading-tight font-semibold tracking-[0.05em] tabular-nums wrap-anywhere ${c.dompet ? "mt-0.5" : "mt-3.5"}`}
            >
              {berjarak(a.nomor)}
            </p>
            <div className="mt-3.5 flex items-center justify-between gap-3">
              <p
                className={`min-w-0 leading-tight font-semibold wrap-anywhere ${namaKelas}`}
              >
                {a.nama}
              </p>
              <button
                type="button"
                onClick={salin}
                aria-label={`Salin nomor ${a.bank}`}
                className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-white/45 bg-white/12 px-4 text-[15px] font-semibold active:bg-white/25 ${FOKUS_TERANG}`}
              >
                {disalin ? (
                  <Check aria-hidden="true" size={17} />
                ) : (
                  <Copy aria-hidden="true" size={17} />
                )}
                {disalin ? "Disalin" : "Salin"}
              </button>
            </div>
            <p
              role="status"
              className={
                disalin ? "sr-only" : "mt-3 text-sm font-semibold empty:hidden"
              }
            >
              {disalin ? `Nomor ${a.bank} disalin.` : kabar}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function KartuQris({ a }) {
  const logo = useContext(LogoResmi);
  const nama = a.bank || "QRIS";
  const gambar = /^qris$/i.test(nama) ? logo?.qris : logoBank(logo, nama);
  return (
    <div className="rounded-2xl bg-white p-5 text-center text-tinta shadow-[0_10px_24px_rgb(0_0_0/0.18)]">
      {gambar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={gambar}
          alt={nama}
          className="mx-auto h-8 max-w-40 object-contain"
        />
      ) : (
        <p className="text-[19px] font-bold">{nama}</p>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={a.gambar}
        alt={`Kode ${nama} ${a.nama}`}
        className="mx-auto mt-3 w-full max-w-60 rounded-lg"
      />
      {a.nama && <p className="mt-2">atas nama {a.nama}</p>}
      <a
        href={`${a.gambar}?download=qris.jpg`}
        className="mt-3 inline-flex min-h-11 items-center rounded-full bg-tinta px-5 font-semibold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        Simpan gambarnya
      </a>
    </div>
  );
}

// Rekening, dompet digital, dan QRIS di semua tema. ukiran: kelas permukaan
// kartu milik tema sendiri. gerak(i): gerakan masuk tiap kartu.
export default function KartuHadiah({
  amplop = [],
  ukiran,
  namaKelas = "text-[17px]",
  gerak = () => ({}),
  className = "mt-6",
}) {
  const nomor = amplop.filter((a) => !a.gambar);
  const lipat = nomor.length > 2;
  const [dibuka, setDibuka] = useState(0);
  return (
    <ul className={`flex max-w-90 flex-col gap-3 ${className}`}>
      {nomor.map((a, i) => (
        <motion.li key={i} {...gerak(i)}>
          <Kartu
            a={a}
            lipat={lipat}
            buka={!lipat || dibuka === i}
            onBuka={() => setDibuka(dibuka === i ? null : i)}
            ukiran={ukiran}
            namaKelas={namaKelas}
          />
        </motion.li>
      ))}
      {amplop
        .filter((a) => a.gambar)
        .map((a) => (
          <motion.li key={a.gambar} {...gerak(0)}>
            <KartuQris a={a} />
          </motion.li>
        ))}
    </ul>
  );
}
