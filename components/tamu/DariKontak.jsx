"use client";

import { ChevronDown, ContactRound, FileUp, Search } from "lucide-react";
import { useState } from "react";
import { Jendela } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { bacaFileKontak, bisaPilihKontak, pilihKontak } from "@/lib/kontakHp";

const SEKALI = 100;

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

// Di sebagian HP ada dua layar: pemilih kontak HP, lalu layar milik Chrome yang
// centangnya kosong lagi. Website tidak bisa melewati layar kedua itu.
const DUA_LAYAR = [
  "Centang tamunya, boleh banyak, lalu tekan Selesai.",
  "Muncul layar Berbagi kontak. Tekan lagi namanya sampai tercentang, baru tekan Selesai.",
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

// Tombol di atas isian manual. Android: pemilih kontak bawaan HP. Yang lain
// lewat file kontak, karena browsernya belum mengizinkan.
export default function DariKontak({ onPakai }) {
  // Hanya dipasang setelah jendelanya dibuka, jadi selalu di browser
  const [langsung] = useState(bisaPilihKontak);
  const [pakaiFile, setPakaiFile] = useState(!langsung);
  const [kontak, setKontak] = useState(null);
  const [galat, setGalat] = useState("");
  const buka = async () => {
    setGalat("");
    try {
      const hasil = await pilihKontak();
      if (hasil.length) onPakai(hasil);
      else
        setGalat(
          "Belum ada kontak yang diterima. Di layar Berbagi kontak, tekan lagi namanya sampai huruf depannya jadi centang, baru tekan Selesai.",
        );
    } catch (e) {
      // Ditekan dua kali, pemilihnya sudah terbuka
      if (e.name === "InvalidStateError") return;
      setPakaiFile(true);
      setGalat(
        "Kontaknya belum bisa dibuka. Izinkan akses kontak untuk Chrome di pengaturan HP, atau pakai file kontak.",
      );
    }
  };
  return (
    <section className="mb-5 rounded-2xl bg-ceri-muda p-4 lg:rounded">
      {langsung && (
        <>
          <button
            type="button"
            onClick={buka}
            className={`w-full gap-2.5 ${gayaTombol("utama")}`}
          >
            <ContactRound aria-hidden="true" size={21} className="shrink-0" />
            Pilih dari kontak HP
          </button>
          <ol className="mt-3 grid gap-2 text-sm">
            {DUA_LAYAR.map((cara, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white font-bold text-ceri">
                  {i + 1}
                </span>
                <span className="pt-0.5">{cara}</span>
              </li>
            ))}
          </ol>
        </>
      )}
      <p role="alert" className="mt-2.5 font-semibold text-ceri empty:hidden">
        {galat}
      </p>
      {!pakaiFile && (
        <button
          type="button"
          onClick={() => setPakaiFile(true)}
          className={`mt-1.5 min-h-11 cursor-pointer text-left text-sm font-semibold text-ceri ${FOKUS}`}
        >
          Tamunya banyak? Pakai file kontak, cukup centang sekali
        </button>
      )}
      {pakaiFile && (
        <>
          {!langsung && (
            <p className="mb-3">
              <strong>Ambil dari kontak.</strong> Di HP Android, buka halaman
              ini lewat Chrome untuk memilih langsung. Di sini pakai file kontak
              dulu.
            </p>
          )}
          <label
            className={`w-full gap-2.5 focus-within:outline-3 ${langsung ? "mt-3" : ""} ${gayaTombol("garis")}`}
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
