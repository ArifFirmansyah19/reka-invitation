"use client";

import { useEffect, useState } from "react";
import Undangan from "@/components/undangan/Undangan";

export const PESAN = "reka-coba";

// Undangan di dalam bingkai HP halaman coba. Isinya dikirim halaman coba setiap
// ada yang berubah, tanpa lewat server.
export default function Layar({ kontak }) {
  const [bahan, setBahan] = useState(null);
  useEffect(() => {
    const terima = (e) => {
      if (
        e.origin === window.location.origin &&
        e.source === window.parent &&
        e.data?.jenis === PESAN
      )
        setBahan(e.data);
    };
    window.addEventListener("message", terima);
    window.parent.postMessage(
      { jenis: PESAN, siap: true },
      window.location.origin,
    );
    return () => window.removeEventListener("message", terima);
  }, []);
  if (!bahan) return null;
  return (
    <Undangan
      // Ganti tema atau menutup pratinjau: mulai lagi dari sampul
      key={`${bahan.tema.id}-${bahan.putaran}`}
      tema={bahan.tema}
      data={bahan.data}
      tamu={bahan.tamu}
      kontak={kontak}
      dalamBingkai
    />
  );
}
