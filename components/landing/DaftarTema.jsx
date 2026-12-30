"use client";

import { ChevronDown, PencilLine } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import useDraf from "@/lib/useDraf";
import KartuTema from "./KartuTema";
import { FOKUS, TAUTAN, pilihan } from "./gaya";

// Yang langsung terlihat. Sisanya dibuka lewat tombol.
const AWAL = 4;
const SUASANA_AWAL = 4;

// Kelompok yang isinya sedikit berbagi baris, jadi tidak ada ruang kosong
const LEBAR = {
  1: "",
  2: "col-span-2",
  3: "col-span-2 sm:col-span-3",
};
const DALAM = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
};

// Panah yang berputar saat isinya sedang terbuka
const Panah = ({ terbuka }) => (
  <ChevronDown
    aria-hidden="true"
    size={20}
    className={`shrink-0 transition-transform ${terbuka ? "rotate-180" : ""}`}
  />
);

export default function DaftarTema({ kelompok, pasangan }) {
  const draf = useDraf();
  const isian = draf ?? pasangan;
  const [terbuka, setTerbuka] = useState([]);
  const [semuaSuasana, setSemuaSuasana] = useState(false);
  const buka = (id) =>
    setTerbuka((lama) => (lama.includes(id) ? lama : [...lama, id]));
  const gulirKe = (id) =>
    document.getElementById(id)?.scrollIntoView({ block: "start" });

  // Link seperti /tema#adat dari halaman depan langsung membuka semua isinya
  useEffect(() => {
    const bukaDariLink = () => {
      const id = window.location.hash.slice(1);
      if (!id) return;
      buka(id);
      gulirKe(id);
    };
    const jam = setTimeout(bukaDariLink);
    window.addEventListener("hashchange", bukaDariLink);
    return () => {
      clearTimeout(jam);
      window.removeEventListener("hashchange", bukaDariLink);
    };
  }, []);

  const tutup = (id) => {
    setTerbuka((lama) => lama.filter((x) => x !== id));
    requestAnimationFrame(() => gulirKe(id));
  };
  const lipatSuasana = kelompok.length > SUASANA_AWAL + 1;
  const suasana =
    lipatSuasana && !semuaSuasana ? kelompok.slice(0, SUASANA_AWAL) : kelompok;

  return (
    <>
      {kelompok.length > 1 && (
        <div
          role="group"
          aria-label="Suasana"
          className="mt-3 flex flex-wrap gap-2.5"
        >
          {suasana.map(({ nama, id }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                buka(id);
                gulirKe(id);
              }}
              className={`${pilihan(false)} ${FOKUS}`}
            >
              {nama}
            </button>
          ))}
          {lipatSuasana && (
            <button
              type="button"
              aria-expanded={semuaSuasana}
              onClick={() => setSemuaSuasana(!semuaSuasana)}
              className={`${TAUTAN} ${FOKUS}`}
            >
              {semuaSuasana ? "Sembunyikan" : "Lihat semua suasana"}
              <Panah terbuka={semuaSuasana} />
            </button>
          )}
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl bg-hijau-muda px-5 py-4 text-hijau-gelap lg:rounded">
        <p className="min-w-0 flex-1 basis-64 text-pretty">
          {draf ? (
            <>
              Semua sampul di bawah sudah memakai drafmu,{" "}
              <strong className="wrap-anywhere">
                {draf.wanita} &amp; {draf.pria}
              </strong>
              . Tinggal pilih yang paling cocok.
            </>
          ) : (
            "Mau lihat pakai nama dan fotomu? Isi sekali, langsung terpasang di semua tema."
          )}
        </p>
        <Link href="/coba" className={`max-sm:w-full ${TAUTAN} ${FOKUS}`}>
          <PencilLine aria-hidden="true" size={18} />
          {draf ? "Ubah isian" : "Isi nama dan foto"}
        </Link>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-14 sm:grid-cols-3 md:grid-cols-4 lg:gap-x-7">
        {kelompok.map(({ nama, id, isi }) => {
          const lipat = isi.length > AWAL;
          const penuh = terbuka.includes(id);
          return (
            <section
              key={id}
              id={id}
              aria-labelledby={`judul-${id}`}
              className={`scroll-mt-6 ${LEBAR[isi.length] ?? "col-span-full"}`}
            >
              <h2
                id={`judul-${id}`}
                className="mb-4 text-2xl leading-tight font-bold tracking-[-0.03em]"
              >
                {nama}
              </h2>
              <ul
                className={`grid gap-x-4 gap-y-8 lg:gap-x-7 ${DALAM[isi.length] ?? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"} ${lipat && !penuh ? "sm:max-md:[&>li:nth-child(4)]:hidden" : ""}`}
              >
                {(lipat && !penuh ? isi.slice(0, AWAL) : isi).map((tema) => (
                  <KartuTema
                    key={tema.id}
                    tema={tema}
                    pasangan={isian}
                    berdraf={Boolean(draf)}
                  />
                ))}
              </ul>
              {lipat && (
                <button
                  type="button"
                  aria-expanded={penuh}
                  onClick={() => (penuh ? tutup(id) : buka(id))}
                  className={`mt-8 max-sm:w-full sm:mx-auto sm:flex! sm:min-w-72 ${TAUTAN} ${FOKUS}`}
                >
                  {penuh ? "Sembunyikan" : `Lihat semua tema ${nama}`}
                  <Panah terbuka={penuh} />
                </button>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
