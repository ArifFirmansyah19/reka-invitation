"use client";

import { Eye } from "lucide-react";
import { useState } from "react";
import HargaTema from "@/components/HargaTema";
import Sampul from "@/components/landing/Sampul";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { gayaTombol } from "./gaya";

const SEMUA = "Semua";
const JUDUL = "text-xl font-bold tracking-[-0.02em]";

const Gambar = ({ t, wanita, pria, tanggal }) => (
  <Sampul
    tema={t}
    lubang={t.gelap}
    wanita={wanita || "Alfina"}
    pria={pria || "Arif"}
    tanggal={tanggal || undefined}
  />
);

function Daftar({ tema, idTema, data, onPilih }) {
  const [jenis, setJenis] = useState(SEMUA);
  const semuaJenis = [SEMUA, ...new Set(tema.map((t) => t.kategori))];
  const tampil = tema.filter((t) => jenis === SEMUA || t.kategori === jenis);
  return (
    <section>
      <h2 className={JUDUL}>Pilih template dulu</h2>
      <p className="mt-1 mb-4 text-redup">
        Setelah ini tinggal isi datanya. Harga undangan mengikuti templatenya.
      </p>
      <div
        role="group"
        aria-label="Saring jenis tema"
        className="-mx-4 mb-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0"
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
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-5 xl:grid-cols-4">
        {tampil.map((t) => (
          <li
            key={t.id}
            className={`rounded-2xl bg-white p-1.5 lg:border lg:border-garis ${
              t.id === idTema ? "outline-3 outline-ceri" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => onPilih(t.id)}
              aria-label={`Pakai template ${t.nama}`}
              className={`block w-full cursor-pointer overflow-hidden rounded-xl ${FOKUS}`}
            >
              <Gambar t={t} {...data} />
            </button>
            <div className="flex items-center justify-between gap-1 pt-1 pl-1.5">
              <div className="min-w-0">
                <h3 className="leading-snug font-bold">{t.nama}</h3>
                <HargaTema tarif={t.tarif} className="mt-1 text-[15px]" />
              </div>
              <a
                href={`/demo/${t.id}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Lihat demo ${t.nama}`}
                title="Lihat demo"
                className={`shrink-0 ${gayaTombol("ikon")}`}
              >
                <Eye aria-hidden="true" size={20} />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Langkah 1 memilih template, langkah 2 mengisi formulir (children). Formulir
// hanya disembunyikan, jadi isinya tidak hilang saat templatenya diganti.
export default function PilihTemplate({
  tema,
  idTema,
  onPilih,
  data,
  children,
}) {
  const [memilih, setMemilih] = useState(!idTema);
  const terpilih = tema.find((t) => t.id === idTema);
  const pindah = (nilai) => {
    setMemilih(nilai);
    window.scrollTo(0, 0);
  };
  return (
    <>
      {memilih ? (
        <Daftar
          tema={tema}
          idTema={idTema}
          data={data}
          onPilih={(id) => {
            onPilih(id);
            pindah(false);
          }}
        />
      ) : (
        <div className="mb-8 flex max-w-3xl items-center gap-4 rounded-2xl bg-white p-3 lg:border lg:border-garis">
          <div className="w-26 shrink-0 overflow-hidden rounded-xl">
            <Gambar t={terpilih} {...data} />
          </div>
          <div>
            <p className="text-sm text-redup">Template</p>
            <p className={JUDUL}>{terpilih.nama}</p>
            <HargaTema tarif={terpilih.tarif} lengkap className="mt-1.5" />
            <button
              type="button"
              onClick={() => pindah(true)}
              className={`mt-3 ${gayaTombol("garis")}`}
            >
              Ganti template
            </button>
          </div>
        </div>
      )}
      <div hidden={memilih}>{children}</div>
    </>
  );
}
