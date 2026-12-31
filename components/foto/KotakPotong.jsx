"use client";

import { useRef } from "react";
import { geserKotak } from "@/lib/suntingan";

// Delapan pegangan: empat sisi dan empat sudut
const PEGANGAN = [
  ["n", "atas", "top-0 left-1/2 cursor-ns-resize", "h-1.5 w-9"],
  ["s", "bawah", "top-full left-1/2 cursor-ns-resize", "h-1.5 w-9"],
  ["w", "kiri", "top-1/2 left-0 cursor-ew-resize", "h-9 w-1.5"],
  ["e", "kanan", "top-1/2 left-full cursor-ew-resize", "h-9 w-1.5"],
  ["nw", "kiri atas", "top-0 left-0 cursor-nwse-resize", "size-4"],
  ["ne", "kanan atas", "top-0 left-full cursor-nesw-resize", "size-4"],
  ["sw", "kiri bawah", "top-full left-0 cursor-nesw-resize", "size-4"],
  ["se", "kanan bawah", "top-full left-full cursor-nwse-resize", "size-4"],
];
const PANAH = {
  ArrowLeft: [-0.01, 0],
  ArrowRight: [0.01, 0],
  ArrowUp: [0, -0.01],
  ArrowDown: [0, 0.01],
};

// Kotak potong di atas foto. nilai: { x, y, w, h } dari 0 sampai 1. k: rasio
// dalam ukuran itu, atau null kalau bebas.
export default function KotakPotong({ nilai, k, onUbah }) {
  const wadah = useRef(null);
  const tarik = useRef(null);
  const mulai = (arah) => (e) => {
    if (e.button) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    tarik.current = { arah, x: e.clientX, y: e.clientY, awal: nilai };
  };
  const jalan = (e) => {
    const t = tarik.current;
    if (!t) return;
    const { width, height } = wadah.current.getBoundingClientRect();
    onUbah(
      geserKotak(
        t.awal,
        t.arah,
        (e.clientX - t.x) / width,
        (e.clientY - t.y) / height,
        k,
      ),
    );
  };
  const henti = () => {
    tarik.current = null;
  };
  const pasang = (arah) => ({
    onPointerDown: mulai(arah),
    onPointerMove: jalan,
    onPointerUp: henti,
    onPointerCancel: henti,
    onKeyDown: (e) => {
      const g = PANAH[e.key];
      if (!g) return;
      e.preventDefault();
      e.stopPropagation();
      onUbah(geserKotak(nilai, arah, ...g, k));
    },
  });
  const persen = (n) => `${n * 100}%`;
  return (
    <div ref={wadah} className="absolute inset-0 touch-none overflow-visible">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute shadow-[0_0_0_4000px_rgb(18_15_16/0.62)]"
          style={{
            left: persen(nilai.x),
            top: persen(nilai.y),
            width: persen(nilai.w),
            height: persen(nilai.h),
          }}
        />
      </div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Geser bagian yang dipakai"
        {...pasang("geser")}
        className="absolute cursor-move border-2 border-white focus-visible:outline-3 focus-visible:outline-ceri-lembut"
        style={{
          left: persen(nilai.x),
          top: persen(nilai.y),
          width: persen(nilai.w),
          height: persen(nilai.h),
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent_33.1%,rgb(255_255_255/0.5)_33.1%,rgb(255_255_255/0.5)_33.5%,transparent_33.5%,transparent_66.5%,rgb(255_255_255/0.5)_66.5%,rgb(255_255_255/0.5)_66.9%,transparent_66.9%),linear-gradient(to_bottom,transparent_33.1%,rgb(255_255_255/0.5)_33.1%,rgb(255_255_255/0.5)_33.5%,transparent_33.5%,transparent_66.5%,rgb(255_255_255/0.5)_66.5%,rgb(255_255_255/0.5)_66.9%,transparent_66.9%)]"
        />
        {PEGANGAN.map(([arah, nama, letak, bentuk]) => (
          <button
            key={arah}
            type="button"
            aria-label={`Tarik sisi ${nama}`}
            {...pasang(arah)}
            className={`absolute grid size-11 -translate-1/2 touch-none place-items-center focus-visible:outline-3 focus-visible:outline-ceri-lembut ${letak}`}
          >
            <span
              className={`rounded-full bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.35)] ${bentuk}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
