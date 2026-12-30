"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import Bintang from "@/components/Bintang";
import { useKatalog } from "@/components/Katalog";
import { useKata } from "@/lib/bahasa";
import { FOKUS, JUDUL, TOMBOL_GARIS, WADAH } from "./gaya";

const AWAL = 3;

// Hanya tulisan pelanggan yang undangannya sudah tayang dan disetujui admin.
// Selama belum ada, bagian ini tidak ditampilkan.
export default function Testimoni() {
  const kata = useKata();
  const { testimoni = [] } = useKatalog();
  const [semua, setSemua] = useState(false);
  if (!testimoni.length) return null;
  const tampil = semua ? testimoni : testimoni.slice(0, AWAL);
  return (
    <section aria-labelledby="judul-testimoni" className="bg-ceri-lembut">
      <div className={`${WADAH} py-18 lg:py-28`}>
        <h2 id="judul-testimoni" className={JUDUL}>
          {kata("Kata yang sudah menikah", "From couples who said yes")}
        </h2>
        <ul className="mt-10 grid gap-x-12 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
          {tampil.map((t) => (
            <li key={t.id} className="border-t-2 border-tinta pt-5">
              <figure>
                {t.foto && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={t.foto}
                    alt={t.nama}
                    loading="lazy"
                    className="mb-5 aspect-[4/5] w-full object-cover object-[50%_30%]"
                  />
                )}
                {t.rating && <Bintang n={t.rating} className="mb-3" />}
                <blockquote className="text-xl leading-snug font-medium text-pretty wrap-anywhere lg:text-2xl lg:leading-snug">
                  “{t.isi}”
                </blockquote>
                <figcaption className="mt-4 font-bold">{t.nama}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        {testimoni.length > AWAL && (
          <button
            type="button"
            aria-expanded={semua}
            onClick={() => setSemua(!semua)}
            className={`mt-10 ${TOMBOL_GARIS} ${FOKUS}`}
          >
            {semua
              ? kata("Sembunyikan", "Show less")
              : kata("Baca cerita lainnya", "Read more stories")}
            <ChevronDown
              aria-hidden="true"
              size={20}
              className={`transition-transform ${semua ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>
    </section>
  );
}
