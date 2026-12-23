"use client";

import { gayaTombol } from "./gaya";

export default function TombolCetak() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={gayaTombol("utama")}
    >
      Cetak atau simpan PDF
    </button>
  );
}
