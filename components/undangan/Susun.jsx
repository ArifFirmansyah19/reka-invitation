"use client";

import { createContext, useContext } from "react";
import { disembunyikan, judulGanti, urutanBagian } from "@/lib/susun";

// Judul yang diganti pengantin. Kosong berarti memakai judul bawaan temanya.
const Ganti = createContext("");
export const useJudul = (bawaan) => useContext(Ganti) || bawaan;

// data-bagian dipakai editor untuk menggulir pratinjau ke bagian yang disentuh
export function SatuBagian({ id, judul = "", children }) {
  return (
    <Ganti value={judul}>
      <div data-bagian={id} className="contents">
        {children}
      </div>
    </Ganti>
  );
}

// isi: { acara: <Acara />, ... }. Urutannya ikut lib/susun.js, bukan urutan
// tulisannya di sini.
export default function Susun({ tema, data, isi }) {
  const { susun } = data;
  return urutanBagian(tema.susunan, susun)
    .filter((id) => isi[id] && !disembunyikan(susun, id))
    .map((id) => (
      <SatuBagian key={id} id={id} judul={judulGanti(tema.susunan, susun, id)}>
        {isi[id]}
      </SatuBagian>
    ));
}
