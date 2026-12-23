"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useKatalog } from "@/components/Katalog";
import Sampul from "./Sampul";
import { FOKUS, JUDUL, TAUTAN, WADAH, pilihan } from "./gaya";

export default function Katalog({ pasangan, onPilih }) {
  const { tema: semua } = useKatalog();
  const [kategori, setKategori] = useState("Semua");
  const daftarKategori = ["Semua", ...new Set(semua.map((t) => t.kategori))];
  const daftar =
    kategori === "Semua"
      ? semua
      : semua.filter((tema) => tema.kategori === kategori);

  return (
    <section id="tema" className={`${WADAH} scroll-mt-4 pt-18 lg:pt-28`}>
      <h2 className={JUDUL}>Pilih suasananya dulu.</h2>

      <div
        role="group"
        aria-label="Saring tema"
        className="mt-7 mb-8 flex flex-wrap gap-2.5"
      >
        {daftarKategori.map((nama) => (
          <button
            key={nama}
            type="button"
            aria-pressed={nama === kategori}
            onClick={() => setKategori(nama)}
            className={`min-h-11.5 ${pilihan(nama === kategori)} ${FOKUS}`}
          >
            {nama}
          </button>
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:gap-x-7">
        <AnimatePresence mode="popLayout" initial={false}>
          {daftar.map((tema) => (
            <motion.li
              key={tema.id}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-3"
            >
              <Link href={`/tema/${tema.id}`} className={`group ${FOKUS}`}>
                <Sampul tema={tema} {...pasangan} />
                <h3 className="mt-3 text-[19px] font-bold tracking-[-0.02em] group-hover:underline">
                  {tema.nama}
                </h3>
                <p className="text-redup">{tema.asal ?? tema.kategori}</p>
              </Link>
              <div className="flex flex-wrap gap-x-5">
                <Link
                  href={`/demo/${tema.id}`}
                  aria-label={`Lihat demo ${tema.nama}`}
                  className={`${TAUTAN} ${FOKUS}`}
                >
                  Lihat demo
                </Link>
                <a
                  href="#demo"
                  onClick={() => onPilih(tema.id)}
                  aria-label={`Coba ${tema.nama} dengan namamu`}
                  className={`${TAUTAN} ${FOKUS}`}
                >
                  Coba namamu
                </a>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}
