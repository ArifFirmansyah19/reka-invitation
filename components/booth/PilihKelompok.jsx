"use client";

import { motion } from "motion/react";
import { useEffect, useId, useRef } from "react";
import { useKata } from "@/lib/bahasa";
import { KELOMPOK, KELOMPOK_EN, kelompokAda, sebagian } from "@/lib/bingkai";

// Tombol kelompok template: Adat Nusantara, Bunga, dan seterusnya.
// batas: hanya sebanyak ini yang tampil, yang dipilih selalu ikut.
// denganSemua menambah tombol "Semua", nilainya teks kosong.
export default function PilihKelompok({
  semua,
  dipilih,
  terkunci,
  denganSemua,
  batas,
  onPilih,
  className = "",
}) {
  const ref = useRef(null);
  const tanda = useId();
  const kata = useKata();
  const lengkap = kelompokAda(semua);
  const ada = sebagian(lengkap, dipilih, batas);

  // Tombol yang dipilih digeser ke tengah kalau tertutup di HP
  useEffect(() => {
    const el = ref.current?.querySelector('[aria-pressed="true"]');
    if (el)
      ref.current.scrollTo({
        left: el.offsetLeft - (ref.current.clientWidth - el.offsetWidth) / 2,
        behavior: "smooth",
      });
  }, [dipilih]);

  if (ada.length < 2) return null;
  return (
    <motion.div
      layoutScroll
      ref={ref}
      role="group"
      aria-label="Kelompok template"
      className={`relative flex gap-2 overflow-x-auto py-1 [scrollbar-width:none] ${className}`}
    >
      {[...(denganSemua ? [""] : []), ...ada].map((k) => (
        <button
          key={k}
          type="button"
          disabled={terkunci}
          aria-pressed={k === dipilih}
          onClick={() => onPilih(k)}
          className={`relative min-h-11 shrink-0 cursor-pointer rounded-full border-[1.5px] border-tinta px-4 font-semibold transition-colors duration-300 -outline-offset-3 focus-visible:outline-3 focus-visible:outline-ceri disabled:opacity-60 ${k === dipilih ? "text-white" : "text-tinta hover:bg-tinta/8"}`}
        >
          {/* Satu alas hitam yang meluncur ke tombol yang dipilih */}
          {k === dipilih && (
            <motion.span
              layoutId={tanda}
              aria-hidden="true"
              className="absolute -inset-[1.5px] rounded-full bg-tinta"
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
            />
          )}
          <span className="relative">
            {(kata.en ? KELOMPOK_EN : KELOMPOK)[k] ?? kata("Semua", "All")}
          </span>
        </button>
      ))}
    </motion.div>
  );
}
