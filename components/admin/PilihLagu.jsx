"use client";

import { Check, ChevronDown, LoaderCircle, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { berkasLagu } from "@/lib/lagu";
import { AWALAN_YOUTUBE } from "@/lib/youtube";
import { Jendela } from "./Formulir";
import { KOLOM } from "./gaya";

const alamatLagu = (nilai) =>
  nilai && !nilai.startsWith(AWALAN_YOUTUBE) ? berkasLagu(nilai) : null;

// Satu pemutar untuk semua lagu, jadi tidak pernah berbunyi bersamaan
function usePutar() {
  const audio = useRef(null);
  const [kini, setKini] = useState(null);
  const [keadaan, setKeadaan] = useState("diam");
  useEffect(() => {
    const a = new Audio();
    a.preload = "none";
    a.onplaying = () => setKeadaan("main");
    a.onwaiting = () => setKeadaan("muat");
    a.onended = () => setKeadaan("diam");
    a.onerror = () => a.getAttribute("src") && setKeadaan("gagal");
    audio.current = a;
    return () => {
      a.onerror = null;
      a.pause();
      a.removeAttribute("src");
    };
  }, []);
  const tekan = (id, src) => {
    const a = audio.current;
    if (kini === id && ["main", "muat"].includes(keadaan)) {
      a.pause();
      return setKeadaan("diam");
    }
    if (kini !== id) a.src = src;
    setKini(id);
    setKeadaan("muat");
    a.play().catch((galat) => {
      if (galat.name !== "AbortError") setKeadaan("gagal");
    });
  };
  return { keadaan: (id) => (kini === id ? keadaan : "diam"), tekan };
}

function Baris({ id, judul, ket, src, dipilih, putar, onPilih }) {
  const keadaan = putar.keadaan(id);
  const main = keadaan === "main";
  return (
    <li
      className={`flex items-center gap-3 border-b border-garis py-1.5 last:border-0 ${dipilih ? "text-ceri" : ""}`}
    >
      {src ? (
        <button
          type="button"
          onClick={() => putar.tekan(id, src)}
          aria-label={`${main ? "Hentikan" : "Dengarkan"} ${judul}`}
          className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full transition-colors ${main ? "bg-ceri text-white" : "bg-ceri-muda text-ceri hover:bg-ceri-lembut"} ${FOKUS}`}
        >
          {keadaan === "muat" ? (
            <LoaderCircle
              aria-hidden="true"
              size={20}
              className="animate-spin"
            />
          ) : main ? (
            <Pause aria-hidden="true" size={19} fill="currentColor" />
          ) : (
            <Play
              aria-hidden="true"
              size={19}
              fill="currentColor"
              className="ml-0.5"
            />
          )}
        </button>
      ) : (
        <span className="size-12 shrink-0" />
      )}
      <button
        type="button"
        aria-pressed={dipilih}
        onClick={onPilih}
        className={`flex min-h-14 min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 rounded text-left ${FOKUS}`}
      >
        <span className="min-w-0">
          <span className="block leading-snug font-bold">{judul}</span>
          <span className="block text-sm text-redup">
            {keadaan === "gagal"
              ? "Belum bisa diputar. Cek internetmu."
              : main
                ? "Sedang diputar"
                : ket}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] ${dipilih ? "border-ceri bg-ceri text-white" : "border-tepi"}`}
        >
          {dipilih && <Check size={15} strokeWidth={3.5} />}
        </span>
      </button>
    </li>
  );
}

function Daftar({ lagu, khusus, nilai, onPilih, onTutup }) {
  const putar = usePutar();
  const kelompok = [...new Set(lagu.map((l) => l.kelompok))];
  const baris = (l) => (
    <Baris
      key={l.id}
      {...l}
      dipilih={l.id === nilai}
      putar={putar}
      onPilih={() => onPilih(l.id)}
    />
  );
  return (
    <Jendela judul="Pilih lagu" onTutup={onTutup}>
      <p className="-mt-2 mb-4 text-redup">
        Dengarkan dulu, lalu tekan judulnya untuk memakainya.
      </p>
      <ul>{khusus.map(baris)}</ul>
      {kelompok.map((k) => (
        <section key={k} className="mt-6">
          <h3 className="mb-1 font-bold">{k}</h3>
          <ul>
            {lagu
              .filter((l) => l.kelompok === k)
              .map((l) =>
                baris({
                  id: l.id,
                  judul: l.judul,
                  src: alamatLagu(
                    l.nilai ?? (l.berkas?.startsWith("/") ? l.berkas : ""),
                  ),
                  ket: [
                    l.keterangan,
                    l.jenis === "youtube" && "YouTube",
                    l.dihapus_pada
                      ? "Sudah dihapus"
                      : l.aktif === false && "Nonaktif",
                  ]
                    .filter(Boolean)
                    .join(", "),
                }),
              )}
          </ul>
        </section>
      ))}
    </Jendela>
  );
}

// Lagu terhapus hanya muncul kalau sedang terpilih, supaya tidak ikut berganti.
// ikut diisi nilai pilihan "Lagu bawaan tema" kalau boleh dipilih, dengan
// bawaan berisi lagu temanya. Bisa dipegang React (value) atau dibaca dari
// formulir (name dan defaultValue).
export default function PilihLagu({
  lagu: semua,
  ikut,
  bawaan,
  name,
  value,
  defaultValue = "",
  onChange,
}) {
  const [sendiri, setSendiri] = useState(defaultValue);
  const [buka, setBuka] = useState(false);
  const nilai = value ?? sendiri;
  const lagu = semua.filter((l) => !l.dihapus_pada || l.id === nilai);
  const khusus = [
    ikut !== undefined && {
      id: ikut,
      judul: "Lagu bawaan tema",
      ket: "Ikut berganti kalau temanya diganti",
      src: alamatLagu(bawaan),
    },
    ikut !== "" && {
      id: "",
      judul: "Lagu cadangan Reka",
      ket: "Lagu instrumen dari Reka",
      src: alamatLagu(lagu.find((l) => /canon/i.test(l.judul))?.nilai),
    },
  ].filter(Boolean);
  const terpilih =
    khusus.find((l) => l.id === nilai) ?? lagu.find((l) => l.id === nilai);
  return (
    <>
      {name && <input type="hidden" name={name} value={nilai} />}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Lagu: ${terpilih?.judul ?? "belum dipilih"}`}
        onClick={() => setBuka(true)}
        className={`flex cursor-pointer items-center gap-3 text-left ${KOLOM}`}
      >
        <Play
          aria-hidden="true"
          size={17}
          fill="currentColor"
          className="shrink-0 text-ceri"
        />
        <span className="min-w-0 flex-1 truncate">
          {terpilih?.judul ?? "Pilih lagu"}
        </span>
        <ChevronDown
          aria-hidden="true"
          size={20}
          className="shrink-0 text-redup"
        />
      </button>
      {buka && (
        // Sering berada di dalam <label>, yang meneruskan ketukan ke tombolnya
        <div className="contents" onClick={(e) => e.preventDefault()}>
          <Daftar
            lagu={lagu}
            khusus={khusus}
            nilai={nilai}
            onPilih={(id) => {
              setSendiri(id);
              onChange?.(id);
              setBuka(false);
            }}
            onTutup={() => setBuka(false)}
          />
        </div>
      )}
    </>
  );
}
