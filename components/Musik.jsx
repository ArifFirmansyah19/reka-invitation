"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import useMusik from "@/components/landing/useMusik";
import { JENIS_BERHENTI, JENIS_BUNYI } from "@/lib/kabarMusik";

const Konteks = createContext(null);
export const useMusikSitus = () => useContext(Konteks);

const KOSONG = { lagu: "", idVideo: null, laguCadangan: "", judul: "" };
// Lagu terakhir, dipakai lagi saat kembali dari demo atau halaman masuk
let terakhir = KOSONG;

// Tombolnya tidak boleh menutupi tombol lain di bawah layar HP
const LETAK = {
  "/coba": "fixed bottom-24 left-4 lg:bottom-4",
  "/demo/booth":
    "absolute top-5 right-4 lg:fixed lg:top-auto lg:right-auto lg:bottom-4 lg:left-4",
};

function hentikanBingkai() {
  document
    .querySelectorAll("iframe")
    .forEach((b) =>
      b.contentWindow?.postMessage(
        { jenis: JENIS_BERHENTI },
        window.location.origin,
      ),
    );
}

// Satu pemutar untuk semua halaman umum. Lagunya ditentukan halaman depan lewat
// atur(), jadi yang langsung membuka halaman lain tidak tiba-tiba dengar musik.
export function PenyediaMusik({ children }) {
  const alamat = usePathname();
  const en = alamat === "/en";
  const [info, setInfo] = useState(() => terakhir);
  const [alamatLama, setAlamatLama] = useState(alamat);
  const musik = useMusik({
    ...info,
    otomatis: Boolean(info.lagu),
    ingat: true,
  });
  const { jeda } = musik;

  // Undangan contoh yang tadi berbunyi sudah ditinggalkan
  if (alamat !== alamatLama) {
    setAlamatLama(alamat);
    jeda(false);
  }

  useEffect(() => {
    terakhir = info;
  }, [info]);

  // Undangan contoh di dalam halaman punya lagu sendiri, jadi lagu ini mengalah
  useEffect(() => {
    const terima = (e) => {
      if (e.origin === window.location.origin && e.data?.jenis === JENIS_BUNYI)
        jeda(Boolean(e.data.bunyi));
    };
    window.addEventListener("message", terima);
    return () => window.removeEventListener("message", terima);
  }, [jeda]);

  return (
    <Konteks value={{ ...musik, lagu: info.lagu, atur: setInfo }}>
      {children}
      {(info.lagu || alamat === "/" || en) && (
        <button
          type="button"
          data-musik
          aria-pressed={musik.nyala}
          title={info.judul}
          onClick={() => {
            if (musik.nyala) return musik.matikan();
            hentikanBingkai();
            musik.cobaLagi();
          }}
          className={`${LETAK[alamat] ?? "fixed bottom-4 left-4"} z-30 inline-flex min-h-13 min-w-13 cursor-pointer items-center justify-center gap-2.5 rounded-full border-[1.5px] border-tinta bg-white font-bold text-tinta 2xl:px-5 print:hidden ${FOKUS}`}
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M7 15V4l10-2v11" />
            <circle cx="4.5" cy="15" r="2.5" />
            <circle cx="14.5" cy="13" r="2.5" />
            {!musik.nyala && <path d="M2 2l16 16" />}
          </svg>
          <span className="max-2xl:sr-only">
            {musik.nyala
              ? en
                ? "Stop music"
                : "Matikan musik"
              : en
                ? "Play music"
                : "Putar musik"}
          </span>
        </button>
      )}
    </Konteks>
  );
}
