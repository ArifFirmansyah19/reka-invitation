"use client";

import { useEffect, useState } from "react";
import Undangan from "@/components/undangan/Undangan";
import { PESAN } from "./pesan";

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
  // Mode Susun: gulir ke bagian yang baru disentuh di daftarnya
  const sorot = bahan?.sorot;
  useEffect(() => {
    if (!sorot) return;
    let jeda;
    // Bagian yang baru dinyalakan bisa muncul sedikit terlambat
    const gulir = (sisa) => {
      const halus = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth";
      const tuju = document.querySelector(
        ["> *", ":not(.contents)"]
          .map((x) => `[data-bagian="${CSS.escape(sorot.id)}"]${x}`)
          .join(),
      );
      if (tuju) tuju.scrollIntoView({ block: "start", behavior: halus });
      else if (sorot.id === "pembuka" || sorot.id === "penutup")
        window.scrollTo({
          top: sorot.id === "pembuka" ? 0 : document.body.scrollHeight,
          behavior: halus,
        });
      else if (sisa) jeda = setTimeout(gulir, 120, sisa - 1);
    };
    jeda = setTimeout(gulir, 120, 5);
    return () => clearTimeout(jeda);
  }, [sorot?.id, sorot?.kali]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!bahan) return null;
  return (
    <Undangan
      // Ganti tema atau menutup pratinjau: mulai lagi dari sampul
      key={`${bahan.tema.id}-${bahan.putaran}-${bahan.langsung ? 1 : 0}`}
      tema={bahan.tema}
      data={bahan.data}
      tamu={bahan.tamu}
      kontak={kontak}
      langsung={bahan.langsung}
      booth={bahan.booth}
      dalamBingkai
    />
  );
}
