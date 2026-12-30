"use client";

import { Check } from "lucide-react";
import { FOKUS } from "@/components/landing/gaya";
import { WARNA_ASLI, pilihanWarna } from "@/lib/palet";

// Lima pilihan warna untuk tema yang sedang dipakai. Turunannya dihitung
// sistem, jadi pasangan cukup menekan yang disuka.
export default function PilihWarna({ tema, dipilih, onPilih, ringkas }) {
  const pilihan = pilihanWarna(tema);
  const kini = pilihan.find((p) => p.id === dipilih)?.id ?? WARNA_ASLI;
  return (
    <ul
      aria-label={`Warna tema ${tema.nama}`}
      className={
        ringkas
          ? "flex justify-center gap-3"
          : "grid max-w-md grid-cols-5 gap-1"
      }
    >
      {pilihan.map((p) => (
        <li key={p.id}>
          <button
            type="button"
            aria-pressed={p.id === kini}
            aria-label={ringkas ? `Warna ${p.nama}` : undefined}
            onClick={() => onPilih(p.id === WARNA_ASLI ? "" : p.id)}
            className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl text-sm font-semibold ${ringkas ? "" : "w-full py-1"} ${FOKUS}`}
          >
            <span
              className={`grid place-items-center rounded-full border-2 border-white transition-shadow ${ringkas ? "size-10" : "size-13"} ${p.id === kini ? "ring-3 ring-ceri" : "ring-1 ring-tepi/70"}`}
              style={{
                background: `linear-gradient(135deg, ${p.gelap} 50%, ${p.aksen} 50%)`,
              }}
            >
              {p.id === kini && (
                <span className="grid size-6 place-items-center rounded-full bg-white text-ceri">
                  <Check aria-hidden="true" size={15} strokeWidth={3.5} />
                </span>
              )}
            </span>
            {!ringkas && p.nama}
          </button>
        </li>
      ))}
    </ul>
  );
}
