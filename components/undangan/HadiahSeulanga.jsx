"use client";

import { Check, ChevronDown, Copy } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { cariBank, logoBank } from "@/lib/bank";
import { useSalin } from "./Bagian";
import { Judul, muncul } from "./BagianSeulanga";
import gaya from "./Rumoh.module.css";

const LAIN = {
  terang: "var(--w-6b2a2e,#6B2A2E)",
  gelap: "var(--w-2a1012,#2A1012)",
};

// Nomor yang ditulis rapat dikelompokkan empat-empat supaya mudah dibaca
const berjarak = (nomor) =>
  /^\d+$/.test(nomor) ? nomor.replace(/\d{4}(?=\d)/g, "$& ") : nomor;

const Cip = () => (
  <svg aria-hidden="true" viewBox="0 0 44 32" className="h-6.5 w-9">
    <rect width="44" height="32" rx="6" fill="var(--w-e3c98f,#E3C98F)" />
    <path
      d="M0 11h14v10H0M44 11H30v10h14M14 0v32M30 0v32"
      fill="none"
      stroke="var(--w-9a7a40,#9A7A40)"
      strokeWidth="1.3"
    />
  </svg>
);

function Kepala({ nama, logo }) {
  return logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logo}
      alt={nama}
      className="h-8.5 max-w-32 rounded-md bg-white object-contain px-2.5 py-1.5"
    />
  ) : (
    <span className="truncate text-[19px] font-bold tracking-[-0.01em]">
      {nama}
    </span>
  );
}

// Satu kartu untuk satu rekening. Kalau kartunya banyak, yang tertutup hanya
// memperlihatkan nama banknya, seperti isi dompet.
function Kartu({ a, logo, lipat, buka, onBuka, onSalin, disalin }) {
  const c = cariBank(a.bank) ?? LAIN;
  const kepala = <Kepala nama={a.bank} logo={logoBank(logo, a.bank)} />;
  const KEPALA = "flex h-15 w-full items-center justify-between gap-3 px-5";
  return (
    <div
      className={`overflow-clip rounded-2xl text-white ${gaya.kartu}`}
      style={{ "--terang": c.terang, "--gelap": c.gelap }}
    >
      {lipat ? (
        <button
          type="button"
          aria-expanded={buka}
          onClick={onBuka}
          className={`cursor-pointer text-left -outline-offset-4 focus-visible:outline-3 focus-visible:outline-white ${KEPALA}`}
        >
          {kepala}
          <ChevronDown
            aria-hidden="true"
            size={22}
            className={`shrink-0 text-[color:var(--w-e9d3a2,#E9D3A2)] transition-transform duration-500 ${buka ? "rotate-180" : ""}`}
          />
        </button>
      ) : (
        <div className={KEPALA}>{kepala}</div>
      )}
      <div
        inert={!buka}
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${buka ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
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
              <p className="min-w-0 font-[family-name:var(--font-garamond)] text-[19px] leading-tight font-semibold text-[color:var(--w-f0dcae,#F0DCAE)]">
                {a.nama}
              </p>
              <button
                type="button"
                onClick={onSalin}
                aria-label={`Salin nomor ${a.bank}`}
                className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[color:var(--w-e3c98f,#E3C98F)]/70 px-4 text-[15px] font-semibold active:bg-white/15 ${FOKUS_TERANG}`}
              >
                {disalin ? (
                  <Check aria-hidden="true" size={17} />
                ) : (
                  <Copy aria-hidden="true" size={17} />
                )}
                {disalin ? "Disalin" : "Salin"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KartuQris({ a, logo }) {
  const nama = a.bank || "QRIS";
  return (
    <div className="rounded-2xl bg-[color:var(--w-fbf6ea,#FBF6EA)] p-5 text-center text-[color:var(--w-2a1512,#2A1512)]">
      {logo?.qris && /^qris$/i.test(nama) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logo.qris}
          alt="QRIS"
          className="mx-auto h-8 object-contain mix-blend-multiply"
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
        className={`mt-3 inline-flex min-h-11 items-center rounded-full bg-[color:var(--w-3a1719,#3A1719)] px-5 font-semibold text-white ${FOKUS_TERANG}`}
      >
        Simpan gambarnya
      </a>
    </div>
  );
}

// logo berisi alamat logo resmi per bank, sesuai yang diunggah di Pengaturan
export default function LoveGift({ tema, data, logo }) {
  const { status, salin } = useSalin();
  const daftar = data.amplop ?? [];
  const nomor = daftar.filter((a) => !a.gambar);
  const lipat = nomor.length > 2;
  const [dibuka, setDibuka] = useState(0);
  const [tersalin, setTersalin] = useState(null);
  if (!daftar.length) return null;
  return (
    <section className="px-6 py-10">
      <Judul tema={tema}>Love Gift</Judul>
      <p className="mx-auto mt-3 max-w-[32ch] text-center text-balance">
        Doa restumu sudah cukup. Kalau ingin mengirim hadiah, bisa lewat sini.
      </p>
      <ul className="mx-auto mt-6 flex max-w-90 flex-col gap-2.5">
        {nomor.map((a, i) => (
          <motion.li key={i} {...muncul(i * 0.1)}>
            <Kartu
              a={a}
              logo={logo}
              lipat={lipat}
              buka={!lipat || dibuka === i}
              onBuka={() => setDibuka(dibuka === i ? null : i)}
              disalin={tersalin === i && status.endsWith("disalin.")}
              onSalin={async () => {
                await salin(a);
                setTersalin(i);
              }}
            />
          </motion.li>
        ))}
        {daftar
          .filter((a) => a.gambar)
          .map((a) => (
            <motion.li key={a.gambar} {...muncul()}>
              <KartuQris a={a} logo={logo} />
            </motion.li>
          ))}
      </ul>
      <p
        aria-live="polite"
        className="mt-4 text-center font-semibold empty:hidden"
      >
        {status}
      </p>
    </section>
  );
}
