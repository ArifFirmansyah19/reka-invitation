"use client";

import { useEffect } from "react";
import KodeQr from "@/components/booth/KodeQr";
import MiniStrip from "@/components/booth/MiniStrip";
import { useKatalog } from "@/components/Katalog";
import Sampul from "./Sampul";
import {
  FOKUS,
  FOKUS_TERANG,
  JUDUL,
  TOMBOL_TERANG,
  TOMBOL_UTAMA,
  WADAH,
} from "./gaya";

// Di laptop ada kode QR untuk pindah ke HP. Di HP cukup ditekan.
function Pintu({ judul, ket, alamat, situs, tombol, kelas }) {
  return (
    <div className="flex flex-col items-start">
      <h3 className="text-[34px] leading-none font-bold tracking-[-0.035em] lg:text-[42px]">
        {judul}
      </h3>
      <p className="mt-3 max-w-[30ch] text-lg leading-snug">{ket}</p>
      <div className="mt-6 max-lg:hidden">
        <KodeQr
          tautan={situs + alamat}
          label={`Kode QR untuk membuka ${judul} di HP`}
          className="size-38 rounded-lg"
        />
        <p className="mt-2 font-semibold">Scan pakai kamera HP</p>
      </div>
      <a href={alamat} className={`mt-5 ${kelas}`}>
        {tombol}
      </a>
    </div>
  );
}

// Undangan dan RekaBooth contoh yang bisa langsung dimainkan pengunjung.
// Undangannya memakai tema paling atas di menu Tema.
export default function CobaDulu({ pasangan, situs, onPindah }) {
  const { tema: daftar, bingkai } = useKatalog();
  const tema = daftar[0];

  // Undangan contoh punya musik sendiri, jadi musik halaman ini mengalah
  useEffect(() => {
    const cek = () => {
      if (document.activeElement?.id === "coba-undangan") onPindah();
    };
    window.addEventListener("blur", cek);
    return () => window.removeEventListener("blur", cek);
  }, [onPindah]);

  return (
    <section id="coba" className="scroll-mt-4 pt-18 lg:pt-28">
      <div className={WADAH}>
        <h2 className={JUDUL}>Coba dulu, seperti jadi tamunya.</h2>
      </div>
      <div className="mt-9 grid lg:mt-12 xl:grid-cols-2">
        <div
          className="grid items-center gap-x-10 gap-y-8 px-5 py-12 text-white max-md:justify-items-start md:grid-cols-[auto_1fr] md:px-10 lg:py-16"
          style={{ backgroundColor: tema.gelap }}
        >
          <a
            href={`/demo/${tema.id}`}
            aria-label={`Buka undangan contoh ${tema.nama}`}
            className={`w-52 lg:hidden ${FOKUS_TERANG}`}
          >
            <Sampul tema={tema} lubang={tema.gelap} {...pasangan} />
          </a>
          <iframe
            id="coba-undangan"
            src={`/demo/${tema.id}?bingkai=1`}
            title={`Undangan contoh ${tema.nama}`}
            loading="lazy"
            allow="autoplay; microphone"
            className="hidden h-148 w-75 rounded-[38px] border-[9px] border-[#0E0B0C] lg:block"
            style={{ backgroundColor: tema.gelap }}
          />
          <Pintu
            judul={`Undangan ${tema.nama}`}
            ket="Buka sampulnya, gulir isinya, kirim ucapan, sampai titip suara."
            alamat={`/demo/${tema.id}`}
            situs={situs}
            tombol="Buka undangan"
            kelas={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}
          />
        </div>
        <div
          className="grid items-center gap-x-10 gap-y-8 px-5 py-12 max-md:justify-items-start md:grid-cols-[auto_1fr] md:px-10 lg:py-16"
          style={{ backgroundColor: bingkai[0].latar }}
        >
          <div className="-m-5 w-60 lg:w-68">
            <MiniStrip bingkai={bingkai[0]} pasangan={pasangan} />
          </div>
          <Pintu
            judul="RekaBooth"
            ket="Tulis nama, bergaya tiga kali, lalu unduh stripnya. Bingkainya bisa diganti."
            alamat="/demo/booth"
            situs={situs}
            tombol="Buka RekaBooth"
            kelas={`${TOMBOL_UTAMA} ${FOKUS}`}
          />
        </div>
      </div>
    </section>
  );
}
