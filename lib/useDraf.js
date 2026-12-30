"use client";

import { useEffect, useState } from "react";
import { AWAL_COBA } from "./coba";
import { adaIsinya, ambilDraf, bukaCoba, saring } from "./draf";

const keSampul = (f) => ({ url: f.url, posisi: `50% ${f.y}%` });

// Isian undangan dalam bentuk yang dipakai semua sampul
export const untukSampul = (baris) => {
  const { utama, galeri } = baris.isi.foto;
  return {
    wanita: baris.wanita.trim() || AWAL_COBA.wanita,
    pria: baris.pria.trim() || AWAL_COBA.pria,
    tanggal: baris.tanggal_acara || AWAL_COBA.tanggal_acara,
    foto: utama ? [utama, galeri[0] ?? utama].map(keSampul) : [],
  };
};

// Draf pengunjung di perangkat ini, atau null kalau belum pernah mengisi. Sekali
// diisi, semua sampul di website bisa memakainya.
export default function useDraf() {
  const [draf, setDraf] = useState(null);
  useEffect(() => {
    let batal = false;
    ambilDraf().then((d) => {
      if (!batal && d && adaIsinya(saring(d.baris)))
        setDraf(untukSampul(bukaCoba(d)));
    });
    return () => {
      batal = true;
    };
  }, []);
  return draf;
}
