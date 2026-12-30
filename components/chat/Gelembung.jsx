"use client";

import {
  Ban,
  Check,
  ChevronDown,
  Clock3,
  Download,
  FileText,
  FileX2,
  RotateCw,
  Timer,
} from "lucide-react";
import { useRef } from "react";
import { FOKUS } from "@/components/landing/gaya";
import {
  adalahFoto,
  alamatBerkasChat,
  sisaBerkas,
  tulisUkuran,
} from "@/lib/berkasChat";
import Centang from "./Centang";

const jam = (w) =>
  new Date(w).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

const denganTautan = (teks) =>
  teks.split(/(https?:\/\/[^\s]+[^\s.,;:!?)])/).map((x, i) =>
    i % 2 ? (
      <a
        key={i}
        href={x}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold underline underline-offset-2"
      >
        {x}
      </a>
    ) : (
      x
    ),
  );

// Satu sampai tiga emoji saja ditampilkan besar
const CUMA_EMOJI =
  /^(?:\p{RI}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{EMod}|\u200D\p{Extended_Pictographic})*){1,3}$/u;

// Berkasnya sudah dihapus, tinggal namanya
const Terhapus = ({ b, saya }) => (
  <div
    className={`flex items-center gap-3 rounded-xl p-2.5 ${saya ? "bg-black/10" : "bg-kabut"}`}
  >
    <FileX2 aria-hidden="true" size={24} className="shrink-0 opacity-80" />
    <span className="min-w-0 leading-tight">
      <span className="block truncate font-semibold">{b.nama}</span>
      <span className="text-sm italic opacity-85">File sudah dihapus</span>
    </span>
  </div>
);

function Foto({ b, onBuka }) {
  const [l, t] = [b.lebar || 4, b.tinggi || 3];
  return (
    <button
      type="button"
      onClick={onBuka}
      aria-label={`Buka foto ${b.nama}`}
      className={`block w-full cursor-pointer overflow-hidden rounded-xl bg-tinta/10 ${FOKUS}`}
      // Foto yang sangat panjang dipotong supaya tidak memenuhi layar
      style={{ aspectRatio: Math.max(0.7, Math.min(2.2, l / t)) }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={b.url ?? alamatBerkasChat(b)}
        alt={b.nama}
        loading="lazy"
        draggable={false}
        className="size-full object-cover"
      />
    </button>
  );
}

const Dokumen = ({ b, saya }) => {
  const isi = (
    <>
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-lg ${saya ? "bg-white/20" : "bg-ceri-muda text-ceri"}`}
      >
        <FileText aria-hidden="true" size={23} />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="line-clamp-2 font-semibold wrap-anywhere">
          {b.nama}
        </span>
        <span className="text-sm opacity-85">
          {b.nama.split(".").at(-1).toUpperCase()}, {tulisUkuran(b.ukuran)}
        </span>
      </span>
    </>
  );
  const kelas = `flex w-full items-center gap-3 rounded-xl p-2 ${saya ? "bg-black/10" : "bg-kabut"}`;
  return b.jalur ? (
    <a
      href={alamatBerkasChat(b, true)}
      aria-label={`Unduh ${b.nama}`}
      className={`${kelas} ${FOKUS}`}
    >
      {isi}
      <Download aria-hidden="true" size={20} className="shrink-0" />
    </a>
  ) : (
    <div className={kelas}>{isi}</div>
  );
};

// dipilih: null kalau tidak sedang memilih. onMenu membuka pilihan untuk satu
// pesan: tombol panah di laptop, tekan lama di HP.
export default function Gelembung({
  p,
  nama,
  dibaca,
  sampai,
  dipilih,
  onUlang,
  onMenu,
  onPilih,
  onFoto,
}) {
  const jeda = useRef(null);
  const lama = useRef(false);
  const memilih = dipilih !== null && Boolean(p.id);
  const berkas = p.berkas ?? p.lokal;
  const besar = !berkas && CUMA_EMOJI.test(p.isi);
  const lepas = () => clearTimeout(jeda.current);
  return (
    <li
      className={`relative flex max-w-[84%] flex-col lg:max-w-[70%] ${p.saya ? "items-end self-end" : "items-start self-start"} ${memilih ? "max-w-[76%]" : ""}`}
    >
      <div
        onPointerDown={(e) => {
          lama.current = false;
          if (!p.id || memilih || e.pointerType === "mouse") return;
          lepas();
          jeda.current = setTimeout(() => {
            lama.current = true;
            navigator.vibrate?.(12);
            onMenu();
          }, 450);
        }}
        onPointerUp={lepas}
        onPointerCancel={lepas}
        onPointerMove={(e) =>
          Math.abs(e.movementX) + Math.abs(e.movementY) > 6 && lepas()
        }
        onContextMenu={(e) => {
          if (!p.id || memilih || e.target.closest("a")) return;
          e.preventDefault();
          lepas();
          if (!lama.current) onMenu();
        }}
        onClickCapture={(e) => {
          // Jari yang baru dilepas dari tekan lama tidak ikut membuka fotonya
          if (!lama.current) return;
          lama.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
        className={`group/pesan relative rounded-2xl shadow-[0_1px_2px_rgb(78_18_33/0.18)] max-lg:select-none ${berkas ? "w-64 max-w-full p-1.5 sm:w-72" : "px-3 py-2"} ${
          p.saya
            ? "rounded-br-sm bg-linear-to-br from-[#cc2047] to-ceri text-white"
            : "rounded-bl-sm bg-white"
        } ${p.gagal ? "opacity-70" : ""} ${dipilih ? "ring-3 ring-biru-tua" : ""}`}
      >
        {nama && (
          <p
            className={`mb-0.5 text-sm font-bold ${berkas ? "px-1.5 pt-0.5" : ""} ${p.saya ? "text-white/90" : "text-ceri"}`}
          >
            {nama}
          </p>
        )}
        {berkas &&
          (berkas.hilang ? (
            <Terhapus b={berkas} saya={p.saya} />
          ) : adalahFoto(berkas) ? (
            <Foto b={berkas} onBuka={() => onFoto(berkas)} />
          ) : (
            <Dokumen b={berkas} saya={p.saya} />
          ))}
        {berkas?.jalur && p.waktu && (
          <div
            className={`flex items-center justify-between gap-2 px-1.5 pt-1.5 text-xs ${p.saya ? "text-white/90" : "text-redup"}`}
          >
            <span className="inline-flex items-center gap-1">
              <Timer aria-hidden="true" size={13} />
              {sisaBerkas(p.waktu)}
            </span>
            {adalahFoto(berkas) && (
              <a
                href={alamatBerkasChat(berkas, true)}
                className={`-my-1 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-bold ${p.saya ? "text-white" : "text-ceri"} ${FOKUS}`}
              >
                <Download aria-hidden="true" size={16} />
                Unduh
              </a>
            )}
          </div>
        )}
        <div
          className={`flex flex-wrap items-end justify-end gap-x-2.5 ${berkas ? "px-1.5 pt-1" : ""}`}
        >
          {p.dihapus ? (
            <p className="mr-auto flex items-center gap-1.5 italic opacity-80">
              <Ban aria-hidden="true" size={16} />
              Pesan ini dihapus
            </p>
          ) : (
            p.isi && (
              <p
                className={`mr-auto min-w-0 whitespace-pre-wrap wrap-anywhere ${besar ? "text-[42px] leading-tight" : "leading-snug"}`}
              >
                {denganTautan(p.isi)}
              </p>
            )
          )}
          <span
            className={`-mb-0.5 flex items-center gap-1 text-xs tabular-nums ${p.saya ? "text-white/90" : "text-redup"}`}
          >
            {p.id ? (
              jam(p.waktu)
            ) : p.gagal ? (
              "Belum terkirim"
            ) : (
              <Clock3 aria-label="Mengirim" size={14} />
            )}
            {p.saya && p.id && !p.dihapus && (
              <Centang gelap sampai={p.id <= sampai} dibaca={p.id <= dibaca} />
            )}
          </span>
        </div>
        {p.id && !memilih && (
          <button
            type="button"
            aria-label="Pilihan pesan"
            onClick={onMenu}
            className={`absolute top-1 grid size-8 cursor-pointer place-items-center rounded-full bg-white text-tinta opacity-0 shadow-[0_1px_4px_rgb(31_27_29/0.3)] group-hover/pesan:opacity-100 focus-visible:opacity-100 max-lg:hidden ${p.saya ? "-left-10" : "-right-10"} ${FOKUS}`}
          >
            <ChevronDown aria-hidden="true" size={18} />
          </button>
        )}
      </div>
      {memilih && (
        <button
          type="button"
          role="checkbox"
          aria-checked={dipilih}
          aria-label={`Pilih pesan ${p.isi || berkas?.nama || "yang dihapus"}`}
          onClick={onPilih}
          className={`absolute inset-y-0 w-[100vw] cursor-pointer lg:w-[calc(100%+4rem)] ${p.saya ? "right-0" : "left-0"} ${FOKUS}`}
        >
          <span
            aria-hidden="true"
            className={`absolute -top-2 grid size-7 place-items-center rounded-full border-2 border-white shadow-[0_1px_4px_rgb(31_27_29/0.35)] ${p.saya ? "-right-2" : "-left-2"} ${dipilih ? "bg-biru-tua text-white" : "bg-tinta/25"}`}
          >
            {dipilih && <Check size={16} strokeWidth={3.5} />}
          </span>
        </button>
      )}
      {p.gagal && (
        <button
          type="button"
          onClick={onUlang}
          className={`mt-1 inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-semibold text-ceri-tua ${FOKUS}`}
        >
          <RotateCw aria-hidden="true" size={15} />
          Kirim lagi
        </button>
      )}
    </li>
  );
}
