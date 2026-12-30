"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { HargaCoret, LabelKelas } from "@/components/HargaTema";
import Sampul from "@/components/landing/Sampul";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { warnai } from "@/lib/palet";

const SEMUA = "Semua";

// Sampul semua template memakai nama, tanggal, dan foto yang sudah diisi
export default function DaftarTema({
  tema,
  dipilih,
  warna,
  pasangan,
  onPilih,
}) {
  const [jenis, setJenis] = useState(SEMUA);
  const semuaJenis = [SEMUA, ...new Set(tema.map((t) => t.kategori))];
  const tampil = tema.filter((t) => jenis === SEMUA || t.kategori === jenis);
  return (
    <section aria-label="Pilih template">
      <div
        role="group"
        aria-label="Saring jenis template"
        className="-mx-4 mb-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:px-1"
      >
        {semuaJenis.map((j) => (
          <button
            key={j}
            type="button"
            aria-pressed={jenis === j}
            onClick={() => setJenis(j)}
            className={`min-h-11 shrink-0 max-lg:rounded-full max-lg:border ${pilihan(jenis === j)} ${FOKUS}`}
          >
            {j}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tampil.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              aria-pressed={t.id === dipilih}
              onClick={() => onPilih(t.id)}
              className={`group block w-full cursor-pointer rounded-2xl bg-white p-1.5 text-left outline-offset-0! transition-shadow lg:border lg:border-garis ${t.id === dipilih ? "ring-3 ring-ceri" : "hover:shadow-[0_10px_24px_-12px_rgb(31_27_29/0.45)]"} ${FOKUS}`}
            >
              <span className="relative block overflow-hidden rounded-xl">
                <Sampul
                  tema={t.id === dipilih ? warnai(t, warna) : t}
                  lubang={t.gelap}
                  {...pasangan}
                />
                {t.id === dipilih && (
                  <span className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-ceri text-white">
                    <Check aria-hidden="true" size={19} strokeWidth={3} />
                  </span>
                )}
              </span>
              <span className="block px-1.5 pt-2 pb-1.5">
                <span className="block leading-snug font-bold">{t.nama}</span>
                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]">
                  <LabelKelas kelas={t.tarif.kelas} />
                  <HargaCoret {...t.tarif} className="font-bold" />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
