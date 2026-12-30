"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import HargaTema from "@/components/HargaTema";
import Sampul from "@/components/landing/Sampul";
import { FOKUS, JUDUL, TOMBOL_GARIS } from "@/components/landing/gaya";
import { AWAL_COBA } from "@/lib/coba";

const AWAL = 8;

// Satu isian dipasang di semua tema yang siap, supaya gampang dibandingkan
export default function SemuaHasil({ daftar, dipilih, isian, onPilih }) {
  const [semua, setSemua] = useState(false);
  const contoh =
    isian.wanita === AWAL_COBA.wanita && isian.pria === AWAL_COBA.pria;
  const tampil = semua ? daftar : daftar.slice(0, AWAL);
  return (
    <section
      id="semua-hasil"
      aria-labelledby="judul-semua-hasil"
      className="scroll-mt-20 pt-18 lg:pt-24"
    >
      <h2 id="judul-semua-hasil" className={JUDUL}>
        {contoh ? "Isi sekali, coba semua tema" : "Undanganmu di semua tema"}
      </h2>
      <p className="mt-4 mb-8 max-w-[52ch] text-lg text-pretty text-redup">
        {contoh
          ? "Isi nama dan fotomu di atas. Semua sampul di sini langsung ikut berubah."
          : "Isinya sama, suasananya beda. Tekan salah satu untuk membuka undangannya."}
      </p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:gap-x-7">
        {tampil.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              aria-pressed={t.id === dipilih}
              onClick={() => onPilih(t.id)}
              className={`group block w-full cursor-pointer text-left ${FOKUS}`}
            >
              <span
                className={`block overflow-hidden ring-ceri ring-offset-[3px] transition-[translate,box-shadow] duration-300 group-hover:-translate-y-1.5 ${t.id === dipilih ? "ring-3" : ""}`}
              >
                <Sampul tema={t} {...isian} />
              </span>
              <span className="mt-3 block text-lg leading-tight font-bold tracking-[-0.02em] group-hover:text-ceri">
                {t.nama}
              </span>
            </button>
            <HargaTema tarif={t.tarif} className="mt-1.5" />
          </li>
        ))}
      </ul>
      {daftar.length > AWAL && (
        <div className="mt-8 flex sm:justify-center">
          <button
            type="button"
            aria-expanded={semua}
            onClick={() => setSemua(!semua)}
            className={`max-sm:w-full ${TOMBOL_GARIS} ${FOKUS}`}
          >
            {semua ? "Sembunyikan" : "Lihat semua tema"}
            <ChevronDown
              aria-hidden="true"
              size={20}
              className={`transition-transform ${semua ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      )}
    </section>
  );
}
