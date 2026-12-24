"use client";

import { TOKOH } from "@/lib/tokoh";

// Memilih tokoh wanita dan pria. Gambarnya potongan kepala dari tokohnya sendiri.
export default function PilihTokoh({ tokoh, onPilih, className = "" }) {
  return (
    <div className={`grid gap-4 ${className}`}>
      {Object.entries(TOKOH).map(([siapa, daftar]) => (
        <fieldset key={siapa}>
          <legend className="mb-2 font-bold">
            {siapa === "wanita" ? "Mempelai wanita" : "Mempelai pria"}
          </legend>
          <div className="grid grid-cols-4 gap-2">
            {daftar.map((nama, i) => (
              <label
                key={nama}
                title={nama}
                className="relative block aspect-square cursor-pointer overflow-hidden rounded-xl bg-[#FBF8EF] ring-1 ring-garis ring-inset has-checked:ring-3 has-checked:ring-ceri has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ceri"
              >
                <input
                  type="radio"
                  name={`tokoh-${siapa}`}
                  checked={tokoh[siapa] === i + 1}
                  onChange={() => onPilih({ ...tokoh, [siapa]: i + 1 })}
                  className="sr-only"
                />
                <span className="sr-only">{nama}</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url("/tema/sepayung/${siapa}-${i + 1}.webp")`,
                    backgroundSize: "540% auto",
                    backgroundPosition:
                      siapa === "wanita" ? "10.500% 8.300%" : "9.500% 3.800%",
                    backgroundRepeat: "no-repeat",
                  }}
                />
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
