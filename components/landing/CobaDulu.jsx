"use client";

import Link from "next/link";
import KodeQr from "@/components/booth/KodeQr";
import MiniStrip from "@/components/booth/MiniStrip";
import { useKatalog } from "@/components/Katalog";
import { useKata } from "@/lib/bahasa";
import TombolBuka from "@/components/undangan/TombolBuka";
import Sampul from "./Sampul";
import { FOKUS, FOKUS_TERANG, JUDUL, TOMBOL_UTAMA, WADAH } from "./gaya";
import Ringkas from "./Ringkas";

// Di laptop ada kode QR untuk pindah ke HP. Di HP cukup ditekan.
function Pintu({ judul, ket, alamat, situs, tombol, kelas }) {
  const kata = useKata();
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
        <p className="mt-2 font-semibold">
          {kata("Scan pakai kamera HP", "Scan with your phone")}
        </p>
      </div>
      {tombol ? (
        <Link
          href={alamat}
          className={`mt-5 max-sm:w-full max-sm:px-2 max-sm:text-base ${kelas}`}
        >
          {tombol}
        </Link>
      ) : (
        <TombolBuka
          sebagai={Link}
          teks={kata("Buka undangan", "Open invitation")}
          href={alamat}
          className={`mt-5 whitespace-nowrap max-sm:w-full max-sm:gap-2 max-sm:px-2 max-sm:text-sm ${kelas}`}
        />
      )}
    </div>
  );
}

// Tepi isinya sejajar dengan judul dan menu, walaupun warnanya selebar layar
const SISI =
  "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 px-5 py-10 sm:gap-x-10 sm:py-12 md:px-10 lg:px-15 lg:py-18 xl:first:pl-[max(60px,calc((100vw-1200px)/2))] xl:first:pr-10 xl:last:pl-14 xl:last:pr-[max(60px,calc((100vw-1200px)/2))]";

// Undangan dan RekaBooth contoh yang bisa langsung dimainkan pengunjung.
// Undangannya memakai Seulanga. Kalau temanya dimatikan, pakai yang paling atas.
export default function CobaDulu({ pasangan, situs }) {
  const kata = useKata();
  const { tema: daftar, bingkai } = useKatalog();
  const siap = daftar.filter((t) => t.siap);
  const tema =
    siap.find((t) => t.desain === "seulanga") ?? siap[0] ?? daftar[0];

  return (
    <section id="coba" className="pt-14 lg:pt-22">
      <div className={WADAH}>
        <h2 className={JUDUL}>
          {kata(
            "Penasaran apa yang dilihat tamumu?",
            "Curious what your guests will see?",
          )}
        </h2>
      </div>
      <div className="mt-7 grid lg:mt-10 xl:grid-cols-2">
        <div
          data-tutor="contoh"
          className={`${SISI} text-white`}
          style={{ backgroundColor: tema.gelap }}
        >
          <Link
            href={`/demo/${tema.id}`}
            aria-label={`Buka undangan contoh ${tema.nama}`}
            className={`w-38 sm:w-64 lg:hidden ${FOKUS_TERANG}`}
          >
            <Sampul tema={tema} lubang={tema.gelap} {...pasangan} />
          </Link>
          <iframe
            src={`/demo/${tema.id}?bingkai=1`}
            title={`Undangan contoh ${tema.nama}`}
            loading="lazy"
            allow="autoplay; microphone"
            className="hidden h-148 w-75 rounded-[38px] border-[9px] border-[#0E0B0C] ring-1 ring-white/25 lg:block"
            style={{ backgroundColor: tema.gelap }}
          />
          <Pintu
            judul={kata(`Undangan ${tema.nama}`, `${tema.nama} invitation`)}
            ket={
              <Ringkas
                hp={kata(
                  "Buka, gulir, kirim ucapan.",
                  "Open, scroll, send wishes.",
                )}
              >
                {kata(
                  "Buka sampulnya, gulir isinya, kirim ucapan, sampai titip suara.",
                  "Open the cover, scroll through, send wishes, even leave a voice note.",
                )}
              </Ringkas>
            }
            alamat={`/demo/${tema.id}`}
            situs={situs}
            kelas={FOKUS_TERANG}
          />
        </div>
        {/* Di HP cukup di bagian RekaBooth, supaya tidak tampil dua kali */}
        <div
          className={`max-sm:hidden ${SISI}`}
          style={{ backgroundColor: bingkai[0].latar }}
        >
          <div className="flex">
            <div className="w-46 lg:w-54 xl:w-62">
              <MiniStrip pas bingkai={bingkai[0]} pasangan={pasangan} />
            </div>
            {/* Di tablet ruangnya lebar, jadi ada contoh bingkai kedua */}
            {bingkai[1] && (
              <div
                aria-hidden="true"
                className="ml-5 hidden w-46 md:block lg:w-54 xl:hidden"
              >
                <MiniStrip
                  pas
                  bingkai={{ ...bingkai[1], latar: "transparent" }}
                  pasangan={pasangan}
                />
              </div>
            )}
          </div>
          <Pintu
            judul="RekaBooth"
            ket={
              <Ringkas
                hp={kata(
                  "Bergaya, lalu unduh fotonya.",
                  "Pose, then download.",
                )}
              >
                {kata(
                  "Tulis nama, bergaya tiga kali, lalu unduh stripnya. Bingkainya bisa diganti.",
                  "Type your name, strike three poses, and download the strip. Frames are yours to pick.",
                )}
              </Ringkas>
            }
            alamat="/demo/booth"
            situs={situs}
            tombol={kata("Buka RekaBooth", "Open RekaBooth")}
            kelas={`${TOMBOL_UTAMA} ${FOKUS}`}
          />
        </div>
      </div>
    </section>
  );
}
