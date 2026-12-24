"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { FOKUS } from "@/components/landing/gaya";
import MiniStrip from "./MiniStrip";
import PilihKelompok from "./PilihKelompok";

// Kalau pilihannya sedikit, semuanya ditampilkan tanpa dikelompokkan
const SEDIKIT = 5;

// Template untuk tamu yang boleh memilih. HP: deretan yang digeser.
// Laptop: tersusun rata, jadi semuanya terlihat sekaligus. sebaris: tetap
// berupa deretan di laptop.
export default function PilihTampilan({
  semua,
  dipilih,
  pasangan,
  terkunci,
  onPilih,
  sebaris = false,
}) {
  const tanda = useId();
  const banyak = semua.length > SEDIKIT;
  const { kelompok } = semua.find((b) => b.id === dipilih) ?? semua[0];
  const tampil = banyak ? semua.filter((b) => b.kelompok === kelompok) : semua;
  return (
    <div className="min-w-0">
      {banyak && (
        <PilihKelompok
          semua={semua}
          dipilih={kelompok}
          terkunci={terkunci}
          // Contoh besarnya ikut berganti ke template pertama di kelompok itu
          onPilih={(k) => onPilih(semua.find((b) => b.kelompok === k).id)}
          className={`-mx-4 mb-3 px-4 ${sebaris ? "" : "lg:mx-0 lg:mb-5 lg:flex-wrap lg:px-0"}`}
        />
      )}
      <motion.div
        key={banyak ? kelompok : "semua"}
        layoutScroll
        role="group"
        aria-label="Pilih template"
        className={`-mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 pt-1 pb-2 [scrollbar-width:none] ${sebaris ? "" : "lg:mx-0 lg:grid lg:grid-cols-[repeat(auto-fill,minmax(108px,1fr))] lg:gap-3 lg:overflow-visible lg:px-0"}`}
      >
        {tampil.map((b, i) => (
          <motion.button
            key={b.id}
            type="button"
            disabled={terkunci}
            aria-pressed={b.id === dipilih}
            onClick={() => onPilih(b.id)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            whileTap={{ scale: 0.96 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 26,
              opacity: { duration: 0.35, delay: i * 0.04 },
            }}
            className={`relative w-26 shrink-0 cursor-pointer snap-start rounded-2xl bg-white p-1 text-center disabled:opacity-60 ${sebaris ? "" : "lg:w-auto lg:max-w-40"} ${FOKUS}`}
          >
            {b.id === dipilih && (
              <motion.span
                layoutId={tanda}
                aria-hidden="true"
                className="absolute inset-0 rounded-2xl bg-tinta"
                transition={{ type: "spring", stiffness: 380, damping: 34 }}
              />
            )}
            <span className="relative block">
              <MiniStrip bingkai={b} pasangan={pasangan} />
              <span
                className={`block truncate px-1 pt-1.5 pb-1 text-sm font-bold transition-colors duration-300 ${b.id === dipilih ? "text-white" : "text-tinta"}`}
              >
                {b.nama}
              </span>
            </span>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
