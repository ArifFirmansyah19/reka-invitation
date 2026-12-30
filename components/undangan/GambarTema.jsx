"use client";

import { createContext, useContext } from "react";

// Warna pilihan pasangan, supaya hiasan bergambar ikut berganti
export const WarnaGambar = createContext(undefined);

// Hiasan tema dari /public/tema. Versi warna lainnya ada di folder bernama
// warnanya, dibuat dengan seni/warna_tema.py.
export default function GambarTema({ src, alt = "", ...sisa }) {
  const warna = useContext(WarnaGambar);
  const alamat =
    warna && src.endsWith(".webp")
      ? src.replace(/\/([^/]+)$/, `/${warna}/$1`)
      : src;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={alamat} alt={alt} {...sisa} />;
}
