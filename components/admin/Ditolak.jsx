"use client";

import { ShieldAlert, X } from "lucide-react";
import { useEffect, useState } from "react";
import { FOKUS_TERANG } from "@/components/landing/gaya";

const PESAN = {
  admin: "Halaman itu khusus admin. Akunmu tidak punya akses.",
  pemilik: "Halaman itu khusus admin utama. Akunmu tidak punya akses.",
};

// Muncul setelah membuka alamat yang bukan haknya
export default function Ditolak({ jalur }) {
  const [pesan, setPesan] = useState("");
  useEffect(() => {
    const url = new URL(window.location.href);
    const isi = PESAN[url.searchParams.get("tolak")];
    if (!isi) return;
    url.searchParams.delete("tolak");
    window.history.replaceState(window.history.state, "", url);
    setPesan(isi);
  }, [jalur]);
  useEffect(() => {
    if (!pesan) return;
    const jam = setTimeout(() => setPesan(""), 7000);
    return () => clearTimeout(jam);
  }, [pesan]);
  return (
    <div
      role="alert"
      className="fixed inset-x-4 top-[calc(4.75rem+env(safe-area-inset-top))] z-50 mx-auto max-w-md empty:hidden"
    >
      {pesan && (
        <div className="flex items-center gap-3 rounded-2xl bg-tinta py-2 pr-2 pl-4 text-white shadow-[0_18px_40px_-16px_rgb(31_27_29/0.6)] motion-safe:animate-muncul">
          <ShieldAlert aria-hidden="true" size={22} className="shrink-0" />
          <p className="min-w-0 flex-1 leading-snug font-semibold">{pesan}</p>
          <button
            type="button"
            onClick={() => setPesan("")}
            aria-label="Tutup"
            className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-white/15 ${FOKUS_TERANG}`}
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
