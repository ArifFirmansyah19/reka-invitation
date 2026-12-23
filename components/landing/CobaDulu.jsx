"use client";

import { useEffect } from "react";
import KodeQr from "@/components/booth/KodeQr";
import MiniStrip from "@/components/booth/MiniStrip";
import { useKatalog } from "@/components/Katalog";
import TombolBuka from "@/components/undangan/TombolBuka";
import Sampul from "./Sampul";
import { FOKUS, FOKUS_TERANG, JUDUL, TOMBOL_UTAMA, WADAH } from "./gaya";
import Ringkas from "./Ringkas";

// Di laptop ada kode QR untuk pindah ke HP. Di HP cukup ditekan.
function Pintu({ judul, ket, alamat, situs, tombol, kelas }) {
  return (
    <div className="flex flex-col items-start">
      <h3 className="text-2xl leading-none font-bold tracking-[-0.035em] wrap-anywhere sm:text-4xl">
        {judul}
      </h3>
      <p className="mt-3 max-w-[30ch] leading-snug sm:text-lg">{ket}</p>
      <div className="mt-6 max-lg:hidden">
        <KodeQr
          tautan={situs + alamat}
          label={`Kode QR untuk membuka ${judul} di HP`}
          className="size-38 rounded-lg"
        />
        <p className="mt-2 font-semibold">Scan pakai kamera HP</p>
      </div>
      {tombol ? (
        <a
          href={alamat}
          className={`mt-5 max-sm:w-full max-sm:px-2 max-sm:text-base ${kelas}`}
        >
          {tombol}
        </a>
      ) : (
        <TombolBuka
          sebagai="a"
          href={alamat}
          className={`mt-5 whitespace-nowrap max-sm:w-full max-sm:gap-2 max-sm:px-2 max-sm:text-sm ${kelas}`}
        />
      )}
    </div>
  );
}

// Undangan dan RekaBooth contoh yang bisa langsung dimainkan pengunjung.
// Undangannya memakai tema paling atas di menu Tema.
export default function CobaDulu({ pasangan, situs, onPindah }) {
  const { tema: daftar, bingkai } = useKatalog();
  const tema = daftar.find((t) => t.siap) ?? daftar[0];

  // Undangan contoh punya musik sendiri, jadi musik halaman ini mengalah
  useEffect(() => {
    const cek = () => {
      if (document.activeElement?.id === "coba-undangan") onPindah();
    };
    window.addEventListener("blur", cek);
    return () => window.removeEventListener("blur", cek);
  }, [onPindah]);

  return (
    <section id="coba" className="pt-18 lg:pt-28">
      <div className={WADAH}>
        <h2 className={JUDUL}>Penasaran apa yang dilihat tamumu?</h2>
      </div>
      <div className="mt-10 grid xl:grid-cols-2">
        <div
          className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 px-5 py-10 text-white sm:grid-cols-[auto_minmax(0,22rem)] sm:justify-center sm:gap-x-10 sm:py-12 md:px-10 lg:py-16"
          style={{ backgroundColor: tema.gelap }}
        >
          <a
            href={`/demo/${tema.id}`}
            aria-label={`Buka undangan contoh ${tema.nama}`}
            className={`w-38 sm:w-64 lg:hidden ${FOKUS_TERANG}`}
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
            ket={
              <Ringkas hp="Buka, gulir, kirim ucapan.">
                Buka sampulnya, gulir isinya, kirim ucapan, sampai titip suara.
              </Ringkas>
            }
            alamat={`/demo/${tema.id}`}
            situs={situs}
            kelas={FOKUS_TERANG}
          />
        </div>
        {/* Di HP cukup di bagian RekaBooth, supaya tidak tampil dua kali */}
        <div
          className="max-sm:hidden grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 px-5 py-10 sm:grid-cols-[auto_minmax(0,22rem)] sm:justify-center sm:gap-x-10 sm:py-12 md:px-10 lg:py-16"
          style={{ backgroundColor: bingkai[0].latar }}
        >
          <div className="flex">
            <div className="-m-5 w-48 sm:w-58 lg:w-68">
              <MiniStrip bingkai={bingkai[0]} pasangan={pasangan} />
            </div>
            {/* Di tablet ruangnya lebar, jadi ada contoh bingkai kedua */}
            {bingkai[1] && (
              <div
                aria-hidden="true"
                className="-m-5 ml-0 hidden w-58 sm:block lg:w-68 xl:hidden"
              >
                <MiniStrip
                  bingkai={{ ...bingkai[1], latar: "transparent" }}
                  pasangan={pasangan}
                />
              </div>
            )}
          </div>
          <Pintu
            judul="RekaBooth"
            ket={
              <Ringkas hp="Bergaya, lalu unduh fotonya.">
                Tulis nama, bergaya tiga kali, lalu unduh stripnya. Bingkainya
                bisa diganti.
              </Ringkas>
            }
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
