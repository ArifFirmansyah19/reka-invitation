"use client";

import { Camera, FileText, Image as Gambar, Paperclip, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import {
  DOKUMEN,
  MAKS_BERKAS,
  adalahFoto,
  tipeBerkas,
  tulisUkuran,
} from "@/lib/berkasChat";
import { siapkanFoto } from "@/lib/foto";

export const MAKS_LAMPIRAN = 5;

// Foto dikecilkan dulu di browser, dokumen dikirim apa adanya
export async function siapkanLampiran(file) {
  if (file.type.startsWith("image/")) {
    const { url } = await siapkanFoto(file);
    const isi = await fetch(url).then((r) => r.blob());
    const g = await createImageBitmap(isi);
    const hasil = {
      kunci: crypto.randomUUID(),
      file: isi,
      url,
      nama: `${file.name.replace(/\.[^.]*$/, "") || "foto"}.jpg`,
      tipe: "image/jpeg",
      ukuran: isi.size,
      lebar: g.width,
      tinggi: g.height,
    };
    g.close();
    return hasil;
  }
  const tipe = tipeBerkas(file);
  if (!tipe)
    throw new Error("Yang bisa dikirim: foto, PDF, Word, Excel, PowerPoint.");
  if (file.size > MAKS_BERKAS) throw new Error("Dokumennya lebih dari 10 MB.");
  if (!file.size) throw new Error("Dokumennya kosong.");
  return {
    kunci: crypto.randomUUID(),
    file,
    nama: file.name,
    tipe,
    ukuran: file.size,
  };
}

const JENIS = [
  ["Kamera", Camera, "bg-ceri", { accept: "image/*", capture: "environment" }],
  ["Foto", Gambar, "bg-[#7a3fc0]", { accept: "image/*", multiple: true }],
  ["Dokumen", FileText, "bg-[#1769c9]", { accept: DOKUMEN, multiple: true }],
];

// Tombol penjepit kertas di samping kolom tulis
export function TombolLampiran({ onPilih }) {
  const [buka, setBuka] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!buka) return;
    const luar = (e) => !ref.current?.contains(e.target) && setBuka(false);
    const tekan = (e) => e.key === "Escape" && setBuka(false);
    document.addEventListener("pointerdown", luar);
    document.addEventListener("keydown", tekan);
    return () => {
      document.removeEventListener("pointerdown", luar);
      document.removeEventListener("keydown", tekan);
    };
  }, [buka]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Kirim foto atau dokumen"
        aria-expanded={buka}
        onClick={() => setBuka(!buka)}
        className={`grid size-12 cursor-pointer place-items-center rounded-full text-redup transition-colors hover:text-tinta ${FOKUS}`}
      >
        <Paperclip aria-hidden="true" size={22} />
      </button>
      <div
        className={`absolute right-0 bottom-full z-20 mb-3 flex w-max max-[360px]:-right-9 max-w-66 origin-bottom-right flex-wrap gap-1 rounded-2xl bg-white p-3 shadow-[0_18px_40px_-14px_rgb(31_27_29/0.45)] ${buka ? "motion-safe:animate-muncul" : "hidden"}`}
      >
        {JENIS.map(([nama, Ikon, warna, isian]) => (
          <label
            key={nama}
            className={`flex w-19 cursor-pointer flex-col items-center gap-1.5 rounded-xl py-2 text-sm font-semibold hover:bg-kabut has-focus-visible:outline-3 has-focus-visible:outline-ceri ${isian.capture ? "pointer-fine:hidden" : ""}`}
          >
            <span
              className={`grid size-13 place-items-center rounded-full text-white ${warna}`}
            >
              <Ikon aria-hidden="true" size={23} />
            </span>
            {nama}
            <input
              type="file"
              {...isian}
              className="sr-only"
              onChange={(e) => {
                const file = [...e.target.files];
                e.target.value = "";
                setBuka(false);
                if (file.length) onPilih(file);
              }}
            />
          </label>
        ))}
        <p className="w-full px-1 pt-1 text-center text-sm text-redup">
          Terhapus otomatis setelah 3 hari
        </p>
      </div>
    </div>
  );
}

// Yang sudah dipilih tapi belum dikirim
export const DaftarLampiran = ({ isi, onBuang }) =>
  isi.length > 0 && (
    <ul
      aria-label="Siap dikirim"
      className="flex gap-3 overflow-x-auto border-t border-garis bg-white px-3 pt-3"
    >
      {isi.map((b) => (
        <li
          key={b.kunci}
          className="relative flex h-18 shrink-0 items-center gap-2 rounded-xl bg-kabut"
        >
          {adalahFoto(b) ? (
            <span
              role="img"
              aria-label={b.nama}
              className="size-18 rounded-xl bg-cover bg-center"
              style={{ backgroundImage: `url("${b.url}")` }}
            />
          ) : (
            <span className="flex max-w-52 items-center gap-2.5 pr-9 pl-3 leading-tight">
              <FileText
                aria-hidden="true"
                size={24}
                className="shrink-0 text-ceri"
              />
              <span className="min-w-0">
                <span className="block truncate font-semibold">{b.nama}</span>
                <span className="text-sm text-redup">
                  {tulisUkuran(b.ukuran)}
                </span>
              </span>
            </span>
          )}
          <button
            type="button"
            aria-label={`Batal kirim ${b.nama}`}
            onClick={() => onBuang(b)}
            className={`absolute -top-1.5 -right-1.5 grid size-8 cursor-pointer place-items-center rounded-full border-2 border-white bg-tinta text-white ${FOKUS}`}
          >
            <X aria-hidden="true" size={15} strokeWidth={3} />
          </button>
        </li>
      ))}
    </ul>
  );
