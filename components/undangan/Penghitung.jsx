"use client";

import { useEffect } from "react";
import { catatKunjungan } from "./aksi";

// Tamu yang membuka lagi dari HP yang sama dihitung satu orang
export default function Penghitung({ slug }) {
  useEffect(() => {
    const jeda = setTimeout(() => {
      const kunci = `reka-dibuka-${slug}`;
      let baru = true;
      try {
        baru = !localStorage.getItem(kunci);
        localStorage.setItem(kunci, "1");
      } catch {
        // Mode privat: tetap dihitung sebagai tamu baru
      }
      catatKunjungan(slug, baru).catch(() => {});
    }, 1200);
    return () => clearTimeout(jeda);
  }, [slug]);
  return null;
}
