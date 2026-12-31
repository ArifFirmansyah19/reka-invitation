"use client";

import { useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import MiniStrip from "./MiniStrip";
import PilihKelompok from "./PilihKelompok";

// Semua template dalam kotak-kotak. Nomornya mengikuti urutan dipilih.
export default function KisiTemplate({
  bingkai,
  pilih,
  penuh,
  pasangan,
  onTekan,
}) {
  const [kelompok, setKelompok] = useState("");
  return (
    <>
      <PilihKelompok
        semua={bingkai}
        dipilih={kelompok}
        denganSemua
        onPilih={setKelompok}
        className="mb-4 max-lg:-mx-4 max-lg:px-4"
      />
      <div
        role="group"
        aria-label="Template RekaBooth"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      >
        {bingkai
          .filter((b) => !kelompok || b.kelompok === kelompok)
          .map((b) => {
            const nomor = pilih.indexOf(b.id) + 1;
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={nomor > 0}
                disabled={!nomor && penuh}
                onClick={() => onTekan(b.id)}
                className={`relative cursor-pointer touch-manipulation rounded-2xl p-1.5 text-left transition-[background-color,scale] active:scale-[0.97] disabled:opacity-45 ${FOKUS} ${nomor ? "bg-ceri text-white" : "bg-white lg:bg-kabut"}`}
              >
                <MiniStrip bingkai={b} pasangan={pasangan} />
                {nomor > 0 && (
                  <span className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-ceri font-bold ring-2 ring-white">
                    {nomor}
                  </span>
                )}
                <span className="block px-1.5 pt-2 pb-1 font-bold">
                  {b.nama}
                </span>
              </button>
            );
          })}
      </div>
    </>
  );
}

// Bar di bawah layar: jumlah atau harganya, lalu tombol lanjutnya
export const BarPilihan = ({ ringkas, children }) => (
  <div className="sticky bottom-0 z-10 mt-6 flex max-lg:fixed max-lg:inset-x-0 items-center justify-between gap-x-5 bg-kabut/95 px-4 py-3 max-lg:bottom-[calc(4.6rem+env(safe-area-inset-bottom))] lg:justify-start lg:bg-white/95 lg:px-0">
    <p role="status" className="leading-tight font-semibold">
      {ringkas}
    </p>
    {children}
  </div>
);
