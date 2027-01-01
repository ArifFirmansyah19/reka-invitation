"use client";

import { ChevronDown, ContactRound, FileUp, Search } from "lucide-react";
import { useState } from "react";
import { Jendela } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import {
  bacaFileKontak,
  bisaPilihKontak,
  diAndroid,
  pilihKontak,
} from "@/lib/kontakHp";

const SEKALI = 100;
const TEKS = `min-h-11 cursor-pointer font-semibold text-ceri ${FOKUS}`;

// Isi file kontak, lalu dicentang siapa saja yang diundang
function Centang({ kontak, onPakai, onTutup }) {
  const [pilih, setPilih] = useState(() => new Set());
  const [cari, setCari] = useState("");
  const [banyak, setBanyak] = useState(SEKALI);
  const kata = cari.trim().toLowerCase();
  const tampil = kontak
    .map((k, i) => ({ ...k, i }))
    .filter((k) => `${k.nama} ${k.nomor}`.toLowerCase().includes(kata));
  const semua = tampil.length > 0 && tampil.every((k) => pilih.has(k.i));
  const ganti = (daftar, nyala) =>
    setPilih((lama) => {
      const baru = new Set(lama);
      daftar.forEach((i) => (nyala ? baru.add(i) : baru.delete(i)));
      return baru;
    });
  return (
    <Jendela judul="Pilih tamu dari kontak" onTutup={onTutup}>
      <label className="relative block">
        <span className="sr-only">Cari kontak</span>
        <Search
          aria-hidden="true"
          size={19}
          className="absolute top-1/2 left-3.5 -translate-y-1/2 text-redup"
        />
        <input
          type="search"
          value={cari}
          onChange={(e) => {
            setCari(e.target.value);
            setBanyak(SEKALI);
          }}
          placeholder="Cari nama atau nomor"
          className={`${KOLOM} pl-11!`}
        />
      </label>
      <button
        type="button"
        disabled={!tampil.length}
        onClick={() =>
          ganti(
            tampil.map((k) => k.i),
            !semua,
          )
        }
        className={`mt-2 min-h-11 cursor-pointer font-semibold text-ceri disabled:opacity-50 ${FOKUS}`}
      >
        {semua ? "Batalkan semua" : `Pilih semua (${tampil.length})`}
      </button>
      <ul>
        {tampil.slice(0, banyak).map((k) => (
          <li key={k.i} className="border-b border-garis">
            <label className="flex min-h-14 cursor-pointer items-center gap-3.5 py-2">
              <input
                type="checkbox"
                checked={pilih.has(k.i)}
                onChange={(e) => ganti([k.i], e.target.checked)}
                className="size-5.5 shrink-0 accent-ceri"
              />
              <span className="min-w-0 leading-snug">
                <span className="block truncate font-semibold">
                  {k.nama || "Tanpa nama"}
                </span>
                <span className="block text-sm text-redup tabular-nums">
                  {k.nomor}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      {!tampil.length && (
        <p className="py-6 text-redup">Tidak ada yang cocok.</p>
      )}
      {tampil.length > banyak && (
        <button
          type="button"
          onClick={() => setBanyak(banyak + SEKALI * 2)}
          className={`mt-4 w-full ${gayaTombol("garis")}`}
        >
          Tampilkan lagi, sisa {tampil.length - banyak}
        </button>
      )}
      <div className="sticky bottom-0 -mx-5 mt-5 -mb-5 border-t border-garis bg-white px-5 py-3 md:-mx-7 md:-mb-7 md:px-7">
        <button
          type="button"
          disabled={!pilih.size}
          onClick={() => onPakai(kontak.filter((_, i) => pilih.has(i)))}
          className={`w-full ${gayaTombol("utama")}`}
        >
          {pilih.size
            ? `Masukkan ${pilih.size} kontak`
            : "Centang dulu tamunya"}
        </button>
      </div>
    </Jendela>
  );
}

// Android: lewat menu Bagikan di aplikasi Kontak. Pemilih kontak milik Chrome
// buntu di sebagian HP, tombol Selesai di layar keduanya tidak pernah aktif.
const BAGIKAN = [
  "Buka aplikasi Kontak, tahan satu nama, lalu centang tamu yang lain.",
  "Tekan Bagikan. Kalau ditanya, pilih File.",
  "Pilih Reka. Nama dan nomornya langsung masuk ke sini.",
];

const LANGKAH = [
  [
    "iPhone",
    "Buka aplikasi Kontak, tekan Daftar, tahan salah satu daftar, lalu tekan Ekspor. Simpan ke File.",
  ],
  [
    "Android",
    "Buka aplikasi Kontak, tekan menu garis tiga, Kelola kontak, lalu Ekspor kontak. Di HP selain Samsung, cari Ekspor di pengaturan Kontak.",
  ],
  ["Laptop", "Buka contacts.google.com, tekan Ekspor, lalu pilih vCard."],
];

// Di atas isian manual. Android: dibagikan dari aplikasi Kontak. Yang lain
// lewat file kontak, karena browsernya belum mengizinkan.
export default function DariKontak({ onPakai }) {
  // Hanya dipasang setelah jendelanya dibuka, jadi selalu di browser
  const [android] = useState(diAndroid);
  const [langsung, setLangsung] = useState(bisaPilihKontak);
  const [pakaiFile, setPakaiFile] = useState(!android);
  const [kontak, setKontak] = useState(null);
  const [galat, setGalat] = useState("");
  const buka = async () => {
    setGalat("");
    try {
      const hasil = await pilihKontak();
      if (hasil.length) return onPakai(hasil);
    } catch {
      // Sama saja dengan tidak ada yang diterima
    }
    setLangsung(false);
    setGalat(
      "HP ini tidak mengirim kontaknya lewat Chrome. Pakai cara Bagikan di atas.",
    );
  };
  return (
    <section className="mb-5 rounded-2xl bg-ceri-muda p-4 lg:rounded">
      <h3 className="flex items-center gap-2.5 text-lg font-bold">
        <ContactRound aria-hidden="true" size={21} className="text-ceri" />
        Ambil dari kontak HP
      </h3>
      {android ? (
        <>
          <ol className="mt-3 grid gap-2.5">
            {BAGIKAN.map((cara, i) => (
              <li key={i} className="flex gap-3 leading-snug">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white font-bold text-ceri">
                  {i + 1}
                </span>
                <span className="pt-0.5">{cara}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm">
            Reka tidak ada di pilihannya? Hapus aplikasi Reka dari HP, lalu
            pasang lagi lewat Chrome.
          </p>
        </>
      ) : (
        <p className="mt-2 mb-3">
          Pilih file kontak dulu, lalu centang tamunya di sini.
        </p>
      )}
      <p role="alert" className="mt-2.5 font-semibold text-ceri empty:hidden">
        {galat}
      </p>
      {android && (langsung || !pakaiFile) && (
        <div className="mt-1 flex flex-wrap gap-x-5">
          {langsung && (
            <button type="button" onClick={buka} className={TEKS}>
              Coba pilih langsung
            </button>
          )}
          {!pakaiFile && (
            <button
              type="button"
              onClick={() => setPakaiFile(true)}
              className={TEKS}
            >
              Pakai file kontak
            </button>
          )}
        </div>
      )}
      {pakaiFile && (
        <>
          <label
            className={`w-full gap-2.5 focus-within:outline-3 ${android ? "mt-2" : ""} ${gayaTombol("garis")}`}
          >
            <FileUp aria-hidden="true" size={19} className="shrink-0" />
            Buka file kontak (.vcf)
            <input
              type="file"
              accept=".vcf,text/vcard,text/x-vcard"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files[0];
                e.target.value = "";
                if (!file) return;
                setGalat("");
                try {
                  setKontak(await bacaFileKontak(file));
                } catch (salah) {
                  setGalat(salah.message);
                }
              }}
            />
          </label>
          <details className="group mt-1">
            <summary
              className={`flex min-h-11 cursor-pointer list-none items-center gap-1 text-sm font-semibold [&::-webkit-details-marker]:hidden ${FOKUS}`}
            >
              Cara mendapat file kontak
              <ChevronDown
                aria-hidden="true"
                size={17}
                className="transition-transform group-open:rotate-180"
              />
            </summary>
            <dl className="grid gap-2 text-sm">
              {LANGKAH.map(([nama, cara]) => (
                <div key={nama}>
                  <dt className="font-bold">{nama}</dt>
                  <dd>{cara}</dd>
                </div>
              ))}
            </dl>
          </details>
        </>
      )}
      {kontak && (
        <Centang
          kontak={kontak}
          onTutup={() => setKontak(null)}
          onPakai={(hasil) => {
            setKontak(null);
            onPakai(hasil);
          }}
        />
      )}
    </section>
  );
}
