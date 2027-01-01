"use client";

import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  GripVertical,
  RotateCcw,
} from "lucide-react";
import { Reorder, useDragControls } from "motion/react";
import { useRef, useState } from "react";

import { FOKUS } from "@/components/landing/gaya";

import {
  MAKS_KATA,
  NAMA_BAGIAN,
  WAJIB,
  aturTampil,
  bagianTema,
  bagianTerisi,
  dinyalakan,
  disembunyikan,
  kutipanBawaan,
  rapikanSusun,
  urutanBagian,
} from "@/lib/susun";
import Penutup from "@/components/isian/Penutup";
import { Kolom } from "./Formulir";
import { KOLOM, gayaTombol } from "./gaya";

// Warna kepingnya tetap mengikuti bagiannya, jadi mudah dikenali saat berpindah
const WARNA = [
  "bg-ceri-lembut text-ceri-gelap",
  "bg-kuning-lembut text-kuning-gelap",
  "bg-hijau-lembut text-hijau-gelap",
  "bg-biru-lembut text-biru-gelap",
];
const warna = (id) =>
  WARNA[Object.keys(NAMA_BAGIAN).indexOf(id) % WARNA.length];

// Tonjolan di bawah keping yang masuk ke keping berikutnya
const Tonjolan = () => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute -bottom-3.5 left-16 z-10 size-7 rounded-full border-3 border-(--alas) bg-inherit [clip-path:inset(50%_0_0)]"
  />
);

const IKON = `grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-black/8 active:bg-black/14 disabled:opacity-35 ${FOKUS}`;

// Keping yang tempatnya tetap: pembuka di atas, penutup di bawah
function Tetap({ nama, buka, onBuka, akhir, children }) {
  return (
    <div
      className="relative mb-[3px] rounded-lg bg-tinta text-white"
      style={{ zIndex: akhir ? 0 : 60 }}
    >
      <button
        type="button"
        aria-expanded={buka}
        onClick={onBuka}
        className={`flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-lg py-2 pr-3.5 pl-5 text-left ${FOKUS}`}
      >
        <span className="font-bold">{nama}</span>
        <ChevronDown
          aria-hidden="true"
          size={20}
          className={`shrink-0 transition-transform ${buka ? "rotate-180" : ""}`}
        />
      </button>
      {buka && <div className="grid gap-4 px-5 pt-1 pb-6">{children}</div>}
      {!akhir && <Tonjolan />}
    </div>
  );
}

function Keping({
  id,
  urutan,
  jumlah,
  buka,
  sembunyi,
  catatan,
  judul,
  bisaJudul,
  onBuka,
  onPindah,
  onSembunyi,
  onJudul,
  onLihat,
  onLepas,
}) {
  const kendali = useDragControls();
  const nama = NAMA_BAGIAN[id];
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={kendali}
      onDragEnd={onLepas}
      whileDrag={{ scale: 1.02, boxShadow: "0 14px 30px rgb(31 27 29 / 0.28)" }}
      className={`relative mb-[3px] list-none rounded-lg ${sembunyi ? "bg-garis text-redup" : warna(id)}`}
      style={{ zIndex: jumlah - urutan }}
    >
      <div className="flex min-h-14 items-center">
        <button
          type="button"
          onPointerDown={(e) => kendali.start(e)}
          onKeyDown={(e) => {
            const arah = { ArrowUp: -1, ArrowDown: 1 }[e.key];
            if (!arah) return;
            e.preventDefault();
            onPindah(arah);
          }}
          aria-label={`Geser ${nama}. Bisa juga dengan panah atas dan bawah.`}
          className={`ml-1 cursor-grab touch-none active:cursor-grabbing ${IKON}`}
        >
          <GripVertical aria-hidden="true" size={20} />
        </button>
        <button
          type="button"
          aria-expanded={buka}
          onClick={onBuka}
          className={`flex min-h-14 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-lg py-2 pl-1.5 text-left leading-tight ${FOKUS}`}
        >
          <span className="min-w-0">
            <span className="block font-bold">{judul || nama}</span>
            {(sembunyi || catatan) && (
              <span className="mt-0.5 block text-sm">
                {sembunyi ? "Disembunyikan" : catatan}
              </span>
            )}
          </span>
          <ChevronDown
            aria-hidden="true"
            size={20}
            className={`shrink-0 transition-transform ${buka ? "rotate-180" : ""}`}
          />
        </button>
        {WAJIB.includes(id) ? (
          <span className="w-3 shrink-0" />
        ) : (
          <button
            type="button"
            aria-pressed={sembunyi}
            onClick={onSembunyi}
            aria-label={`${sembunyi ? "Tampilkan" : "Sembunyikan"} ${nama}`}
            title={sembunyi ? "Tampilkan" : "Sembunyikan"}
            className={`mr-1 ${IKON}`}
          >
            {sembunyi ? (
              <EyeOff aria-hidden="true" size={20} />
            ) : (
              <Eye aria-hidden="true" size={20} />
            )}
          </button>
        )}
      </div>
      {buka && (
        <div className="grid gap-4 px-5 pt-1 pb-6">
          {bisaJudul && (
            <Kolom label="Judul bagian">
              <input
                maxLength={MAKS_KATA.judul}
                value={judul}
                onChange={(e) => onJudul(e.target.value)}
                placeholder="Kosongkan untuk judul bawaan tema"
                className={KOLOM}
              />
            </Kolom>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={urutan === 0}
              onClick={() => onPindah(-1)}
              className={gayaTombol("teks")}
            >
              <ArrowUp aria-hidden="true" size={18} />
              Naik
            </button>
            <button
              type="button"
              disabled={urutan === jumlah - 1}
              onClick={() => onPindah(1)}
              className={gayaTombol("teks")}
            >
              <ArrowDown aria-hidden="true" size={18} />
              Turun
            </button>
            {onLihat && (
              <button
                type="button"
                onClick={onLihat}
                className={`lg:hidden ${gayaTombol("teks")}`}
              >
                <Eye aria-hidden="true" size={18} />
                Lihat
              </button>
            )}
          </div>
        </div>
      )}
      <Tonjolan />
    </Reorder.Item>
  );
}

const Kata = ({ label, id, baris, susun, onKata, ...lain }) => {
  const Isi = baris ? "textarea" : "input";
  return (
    <Kolom label={label}>
      <Isi
        rows={baris}
        maxLength={MAKS_KATA[id]}
        value={susun[id] ?? ""}
        onChange={(e) => onKata(id, e.target.value)}
        className={KOLOM}
        {...lain}
      />
    </Kolom>
  );
};

export default function ModeSusun({ isi, tema, onUbah, onSorot, onLihat }) {
  const { susun } = isi;
  const [buka, setBuka] = useState("");
  // Bagian yang terakhir digeser, disorot setelah dilepas
  const geser = useRef(null);
  const { urut: bawaan, judul: berjudul } = bagianTema(tema.susunan);
  const urut = urutanBagian(tema.susunan, susun);
  const menempel = ["mundur", "kutipan", "cerita"].filter(
    (id) => !bawaan.includes(id),
  );

  const ada = bagianTerisi(isi, tema.susunan);
  const tutup = (id) =>
    disembunyikan(susun, id) ||
    (id in ada && !ada[id] && !dinyalakan(susun, id));
  const catatan = (id) =>
    id === "booth" || id === "suara"
      ? `Tampil kalau kamu memakai ${NAMA_BAGIAN[id]}`
      : id in ada && !ada[id]
        ? "Masih contoh. Isi dulu di tab Isi data."
        : id === "kutipan"
          ? (isi.kutipan?.teks || isi.kutipan?.arab
              ? isi.kutipan
              : kutipanBawaan(tema.susunan)
            )?.sumber
          : "";

  const ubah = (baru) => onUbah({ ...susun, ...baru });
  const sorotkan = (id) => onSorot?.(id);
  const pindah = (id, arah) => {
    const i = urut.indexOf(id);
    const j = i + arah;
    if (j < 0 || j >= urut.length) return;
    const baru = [...urut];
    [baru[i], baru[j]] = [baru[j], baru[i]];
    ubah({ urut: baru });
    sorotkan(id);
  };
  const bukaKeping = (id) => {
    setBuka(buka === id ? "" : id);
    if (buka !== id) sorotkan(id);
  };
  const kata = (id, nilai) => ubah({ [id]: nilai });
  // Bagian yang sudah dinyalakan tidak ikut dimatikan
  const { nyala, ...lain } = rapikanSusun(susun);
  const berubah = Object.keys(lain).length > 0;

  return (
    <section
      aria-labelledby="judul-susun"
      className={`isolate [--alas:#fff] ${onSorot ? "max-lg:[--alas:var(--color-kabut)]" : ""}`}
    >
      <h2 id="judul-susun" className="text-xl font-bold tracking-[-0.02em]">
        Susun undanganmu
      </h2>
      <p className="mt-1 max-w-[56ch] text-redup">
        Pegang titik-titiknya, lalu geser. Tekan kepingnya untuk mengganti
        judul.
      </p>
      <div className="mt-4 mb-5 flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={!berubah}
          onClick={() =>
            window.confirm(
              "Kembalikan urutan, judul, dan kata-katanya ke bawaan tema?",
            ) && onUbah(nyala ? { nyala } : {})
          }
          className={gayaTombol("teks")}
        >
          <RotateCcw aria-hidden="true" size={18} />
          Kembali ke bawaan
        </button>
      </div>
      <div>
        <Tetap
          nama="Pembuka"
          buka={buka === "pembuka"}
          onBuka={() => bukaKeping("pembuka")}
        >
          <Kata
            label="Salam"
            id="salam"
            susun={susun}
            onKata={kata}
            placeholder="Assalamualaikum, Shalom, atau Halo"
          />
          <Kata
            label="Kalimat pembuka"
            id="pembuka"
            baris={3}
            susun={susun}
            onKata={kata}
            placeholder="Kosongkan untuk kalimat bawaan tema"
          />
        </Tetap>
        <Reorder.Group
          axis="y"
          values={urut}
          onReorder={(baru) => {
            geser.current = true;
            ubah({ urut: baru });
          }}
          className="relative z-10"
        >
          {urut.map((id, i) => (
            <Keping
              key={id}
              id={id}
              urutan={i}
              jumlah={urut.length}
              buka={buka === id}
              sembunyi={tutup(id)}
              catatan={catatan(id)}
              judul={susun.judul?.[id] ?? ""}
              bisaJudul={berjudul.includes(id)}
              onBuka={() => bukaKeping(id)}
              onPindah={(arah) => pindah(id, arah)}
              onSembunyi={() => {
                const nyala = tutup(id);
                onUbah(aturTampil(susun, id, nyala));
                if (nyala) sorotkan(id);
              }}
              onJudul={(nilai) =>
                ubah({ judul: { ...susun.judul, [id]: nilai } })
              }
              onLihat={
                onLihat &&
                (() => {
                  sorotkan(id);
                  onLihat();
                })
              }
              onLepas={() => {
                if (geser.current) sorotkan(id);
                geser.current = null;
              }}
            />
          ))}
        </Reorder.Group>
        <Tetap
          akhir
          nama="Penutup"
          buka={buka === "penutup"}
          onBuka={() => bukaKeping("penutup")}
        >
          <p className="mb-1.5 font-semibold">Kalimat penutup</p>
          <Penutup
            nilai={susun.penutup}
            onUbah={(kalimat) => kata("penutup", kalimat)}
          />
        </Tetap>
        {menempel.length > 0 && (
          <p className="mt-4 text-redup">
            Di tema {tema.nama},{" "}
            {menempel.map((id) => NAMA_BAGIAN[id].toLowerCase()).join(" dan ")}{" "}
            menyatu dengan pembukanya, jadi tidak ikut digeser.
          </p>
        )}
      </div>
    </section>
  );
}
