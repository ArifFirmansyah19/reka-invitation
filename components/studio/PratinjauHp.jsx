"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PESAN } from "@/components/coba/pesan";
import { FOKUS_TERANG } from "@/components/landing/gaya";
import { HargaCoret } from "@/components/HargaTema";
import PilihWarna from "./PilihWarna";

const PANAH = `grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white/12 text-white transition-colors hover:bg-white/22 active:bg-white/30 lg:size-10 lg:bg-tinta/7 lg:text-tinta lg:hover:bg-tinta/14 ${FOKUS_TERANG} lg:focus-visible:outline-ceri`;

// Undangan yang sedang dibuat. Laptop: selalu di samping isian. HP: satu layar
// penuh. Panahnya mengganti tema, isinya tetap.
export default function PratinjauHp({
  bahan,
  asli,
  langsung,
  sorot,
  terbuka,
  catatan,
  onTutup,
  onGeser,
  warna,
  onWarna,
}) {
  const bingkai = useRef(null);
  const [siap, setSiap] = useState(0);
  useEffect(() => {
    const terima = (e) => {
      if (
        e.origin === window.location.origin &&
        e.source === bingkai.current?.contentWindow &&
        e.data?.jenis === PESAN
      )
        setSiap((n) => n + 1);
    };
    window.addEventListener("message", terima);
    return () => window.removeEventListener("message", terima);
  }, []);
  // Ditahan sebentar supaya mengetik tetap ringan
  useEffect(() => {
    const jeda = setTimeout(
      () =>
        bingkai.current?.contentWindow?.postMessage(
          {
            jenis: PESAN,
            putaran: 0,
            tamu: "Tamu undangan",
            booth: "#booth",
            langsung,
            sorot,
            ...bahan,
          },
          window.location.origin,
        ),
      60,
    );
    return () => clearTimeout(jeda);
  }, [bahan, langsung, sorot, siap]);
  useEffect(() => {
    if (!terbuka || window.matchMedia("(min-width: 64rem)").matches) return;
    const akar = document.documentElement;
    const lama = akar.style.overflow;
    akar.style.overflow = "hidden";
    return () => {
      akar.style.overflow = lama;
    };
  }, [terbuka]);
  const { tema } = bahan;
  return (
    <aside
      aria-label="Hasil undangan"
      className={`max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:flex max-lg:flex-col max-lg:bg-tinta max-lg:pt-[env(safe-area-inset-top)] max-lg:text-white lg:sticky lg:top-39 ${terbuka ? "" : "max-lg:invisible"}`}
    >
      <button
        type="button"
        onClick={onTutup}
        className={`inline-flex min-h-13 cursor-pointer items-center justify-center gap-2 font-bold lg:hidden ${FOKUS_TERANG}`}
      >
        <X aria-hidden="true" size={20} />
        Tutup, lanjut mengisi
      </button>
      <div className="max-lg:min-h-0 max-lg:flex-1 lg:mx-auto lg:h-[min(592px,calc(100dvh-23rem))] lg:w-[288px] lg:overflow-clip lg:rounded-[30px] lg:ring-7 lg:ring-tinta">
        <iframe
          ref={bingkai}
          src="/coba/layar"
          title={`Hasil undangan dengan tema ${tema.nama}`}
          allow="autoplay; microphone"
          className="size-full lg:h-[125%] lg:w-[125%] lg:origin-top-left lg:scale-80"
          style={{ backgroundColor: tema.gelap }}
        />
      </div>
      <div className="flex items-center gap-2 px-4 py-3 lg:mx-auto lg:mt-3 lg:w-[302px] lg:px-0 lg:py-0">
        <button
          type="button"
          onClick={() => onGeser(-1)}
          aria-label="Tema sebelumnya"
          className={PANAH}
        >
          <ChevronLeft aria-hidden="true" size={22} />
        </button>
        <p aria-live="polite" className="min-w-0 flex-1 text-center">
          <span className="block truncate leading-tight font-bold">
            {tema.nama}
          </span>
          {tema.tarif && (
            <span className="block text-sm">
              {tema.tarif.kelas.nama},{" "}
              <HargaCoret {...tema.tarif} redup="text-white/75 lg:text-redup" />
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={() => onGeser(1)}
          aria-label="Tema berikutnya"
          className={PANAH}
        >
          <ChevronRight aria-hidden="true" size={22} />
        </button>
      </div>
      <div className="px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:mx-auto lg:mt-3 lg:w-[302px] lg:px-0 lg:pb-0">
        <PilihWarna ringkas tema={asli} dipilih={warna} onPilih={onWarna} />
      </div>
      {catatan && (
        <p className="mx-auto mt-2 w-[302px] text-center text-sm text-balance text-redup max-lg:hidden">
          {catatan}
        </p>
      )}
    </aside>
  );
}
