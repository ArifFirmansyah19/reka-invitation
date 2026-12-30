"use client";

import { createContext, useContext } from "react";

// Halaman depan punya dua bahasa. Tiap kalimat ditulis berdampingan di
// tempatnya, misalnya kata("Masuk", "Log in"), jadi mengubah satu tidak lupa
// yang lain. Halaman tanpa PenyediaBahasa selalu memakai bahasa Indonesia.
const INDONESIA = Object.assign((id) => id, { en: false });
const INGGRIS = Object.assign((_, en) => en, { en: true });

const Konteks = createContext(INDONESIA);

export function PenyediaBahasa({ en, children }) {
  return <Konteks value={en ? INGGRIS : INDONESIA}>{children}</Konteks>;
}

export const useKata = () => useContext(Konteks);
