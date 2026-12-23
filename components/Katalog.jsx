"use client";

import { createContext, useContext } from "react";

const Konteks = createContext(null);

// Membagikan tema, lagu, paket, dan nomor admin dari database ke halaman depan
export function PenyediaKatalog({ nilai, children }) {
  return <Konteks value={nilai}>{children}</Konteks>;
}

export const useKatalog = () => useContext(Konteks);
