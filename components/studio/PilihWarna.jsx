"use client";

import { Check } from "lucide-react";
import { FOKUS } from "@/components/landing/gaya";
import { WARNA_ASLI, pilihanWarna } from "@/lib/palet";

// Lima pilihan warna untuk tema yang sedang dipakai. Turunannya dihitung
// sistem, jadi pasangan cukup menekan yang disuka.
export default function PilihWarna({ tema, dipilih, onPilih, ringkas }) {
  const pilihan = pilihanWarna(tema);
  const aktif = pilihan.find((p) => p.id === dipilih) ?? pilihan[0];
  const kini = aktif.id;
  return (
    <>
      <ul
        aria-label={`Warna tema ${tema.nama}`}
        className={
          ringkas ? "grid grid-cols-5" : "grid max-w-md grid-cols-5 gap-1"
        }
      >
        {pilihan.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              aria-pressed={p.id === kini}
              aria-label={`${p.nama}, ${p.padu}`}
              title={p.padu}
              onClick={() => onPilih(p.id === WARNA_ASLI ? "" : p.id)}
              className={`flex cursor-pointer flex-col items-center w-full rounded-xl font-semibold ${ringkas ? "gap-1 text-[13px] leading-tight" : "gap-1.5 py-1 text-sm"} ${FOKUS}`}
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
              {p.nama}
            </button>
          </li>
        ))}
      </ul>
      <p
        aria-live="polite"
        className={`first-letter:uppercase ${ringkas ? "mt-1.5 text-center text-sm" : "mt-3"}`}
      >
        {aktif.padu}
      </p>
    </>
  );
}
