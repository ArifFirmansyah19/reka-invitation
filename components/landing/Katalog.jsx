"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { useKatalog } from "@/components/Katalog";
import { useKata } from "@/lib/bahasa";
import { rupiah } from "@/lib/paket";
import { kelompokTema } from "@/lib/kelompok";
import Sampul from "./Sampul";
import { FOKUS, JUDUL, TOMBOL_GARIS, WADAH } from "./gaya";
import { namaSuasana, tanggapan } from "./sapaan";

// Letak dua sampul di belakang, sebelum dan saat kartunya disentuh. Bukaannya
// dijaga lebih sempit dari jarak antarkartu, jadi tidak menutupi tetangganya.
const TUMPUK = [
  "group-hover:-translate-y-2.5",
  "rotate-2 translate-x-[1.5%] group-hover:rotate-[3.5deg] group-hover:translate-x-[2%]",
  "-rotate-2 -translate-x-[1.5%] group-hover:-rotate-[3.5deg] group-hover:-translate-x-[2%]",
];

// Halaman depan cukup empat suasana. Selebihnya ada di /tema.
const AWAL = 4;

export default function Katalog({ pasangan }) {
  const { tema: semua } = useKatalog();
  const kata = useKata();
  const [didekati, setDidekati] = useState("");
  return (
    <section id="tema" className={`${WADAH} pt-18 lg:pt-28`}>
      <h2 className={JUDUL}>
        {kata("Mau buat tema apa hari ini?", "What is your mood today?")}
      </h2>
      <p className="mt-4 min-h-7 text-lg text-redup">
        <span
          key={didekati}
          className="inline-block motion-safe:animate-muncul"
        >
          {tanggapan(didekati, kata.en)}
        </span>
      </p>
      <ul className="mt-6 gap-x-7 gap-y-9 max-sm:-mx-5 max-sm:flex max-sm:snap-x max-sm:scroll-px-7 max-sm:overflow-x-auto max-sm:px-7 max-sm:py-4 max-sm:[scrollbar-width:none] sm:mt-10 sm:grid sm:grid-cols-3 sm:px-2 md:grid-cols-4 lg:gap-x-14">
        {kelompokTema(semua)
          .slice(0, AWAL)
          .map(({ nama, id, isi }, i) => (
            <motion.li
              key={id}
              className="max-sm:w-[58%] max-sm:shrink-0 max-sm:snap-start sm:max-md:last:hidden"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.7,
                delay: (i % 4) * 0.08,
                ease: [0.2, 0.8, 0.2, 1],
              }}
            >
              <Link
                href={`/tema#${id}`}
                onPointerEnter={(e) =>
                  e.pointerType === "mouse" && setDidekati(nama)
                }
                onPointerLeave={() => setDidekati("")}
                onFocus={() => setDidekati(nama)}
                onBlur={() => setDidekati("")}
                className={`group block ${FOKUS}`}
              >
                <div className="relative aspect-9/16">
                  {isi
                    .slice(0, 3)
                    .map((tema, n) => (
                      <div
                        key={tema.id}
                        aria-hidden={n > 0}
                        className={`absolute inset-0 origin-bottom shadow-[0_6px_22px_rgb(31_27_29/0.22)] transition-transform duration-500 ease-out ${TUMPUK[n]}`}
                      >
                        <Sampul tema={tema} {...pasangan} />
                      </div>
                    ))
                    .reverse()}
                </div>
                <h3 className="mt-5 text-xl leading-tight font-bold tracking-[-0.02em] transition-colors duration-300 group-hover:text-ceri">
                  {namaSuasana(nama, kata.en)}
                </h3>
                <p className="text-redup">
                  {isi.length}{" "}
                  {kata("tema", isi.length > 1 ? "themes" : "theme")},{" "}
                  {isi.some((t) => t.siap) ? (
                    <>
                      {kata("mulai", "from")}{" "}
                      <strong className="font-bold text-tinta">
                        {rupiah(
                          Math.min(
                            ...isi
                              .filter((t) => t.siap)
                              .map((t) => t.tarif.harga),
                          ),
                        )}
                      </strong>
                    </>
                  ) : (
                    <strong className="font-bold text-tinta">
                      {kata("segera hadir", "coming soon")}
                    </strong>
                  )}
                </p>
              </Link>
            </motion.li>
          ))}
      </ul>
      <div className="mt-6 flex sm:mt-12 sm:justify-center">
        <Link href="/tema" className={`${TOMBOL_GARIS} ${FOKUS}`}>
          {kata("Lihat semua tema", "See all themes")}
        </Link>
      </div>
    </section>
  );
}
