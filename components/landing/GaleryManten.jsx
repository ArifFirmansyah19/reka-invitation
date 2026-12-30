"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import KodeQr from "@/components/booth/KodeQr";
import { useKatalog } from "@/components/Katalog";
import { useKata } from "@/lib/bahasa";
import { rupiah } from "@/lib/paket";
import Ringkas from "./Ringkas";
import { FOKUS, TOMBOL_UTAMA, WADAH } from "./gaya";

// Foto contoh yang berdatangan ke sekeliling kode QR
const FOTO = [
  ["geng", "left-0 top-[4%]", -7],
  ["ketawa", "right-0 top-0", 6],
  ["pendapa", "left-[3%] bottom-0", 5],
  ["piknik", "right-[2%] bottom-[5%]", -6],
];

export default function GaleryManten({ situs }) {
  const kata = useKata();
  const { hargaGaleri } = useKatalog();
  return (
    <section id="galeri" className="overflow-hidden bg-hijau-muda">
      <div
        className={`${WADAH} grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-24`}
      >
        <div className="flex flex-col items-start gap-5 lg:order-last">
          <h2 className="text-[clamp(44px,6.6vw,96px)] leading-[0.95] font-extrabold tracking-[-0.055em]">
            GaleryManten
          </h2>
          <p className="max-w-[38ch] text-[clamp(19px,1.7vw,24px)] leading-[1.4] font-medium text-pretty">
            <Ringkas
              hp={kata(
                "Tamu scan QR, foto dari HP mereka masuk ke Drive kamu.",
                "Guests scan a QR and their photos land in your Drive.",
              )}
            >
              {kata(
                "Foto terbaik sering ada di HP tamu. Pasang satu kode QR di meja, mereka scan, pilih foto, dan semuanya masuk ke Google Drive kamu.",
                "The best shots are often on your guests' phones. Put one QR code on the table, they scan, pick photos, and it all lands in your Google Drive.",
              )}
            </Ringkas>
          </p>
          <p className="text-xl font-bold">
            {rupiah(hargaGaleri)}{" "}
            {kata("untuk satu acara", "for the whole event")}
          </p>
          <Link href="/demo/galeri" className={`${TOMBOL_UTAMA} ${FOKUS}`}>
            {kata("Coba kirim foto", "Try sending a photo")}
          </Link>
        </div>
        <div className="relative mx-auto aspect-[5/4] w-full max-w-130">
          {FOTO.map(([nama, letak, putar], i) => (
            <motion.div
              key={nama}
              initial={{ opacity: 0, scale: 0.7, rotate: 0 }}
              whileInView={{ opacity: 1, scale: 1, rotate: putar }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.7,
                delay: 0.15 + i * 0.14,
                ease: [0.3, 0.7, 0.2, 1],
              }}
              className={`absolute aspect-[4/5] w-[31%] bg-white p-[1.4%] shadow-[0_10px_28px_rgb(22_50_31/0.18)] ${letak}`}
            >
              <div className="relative size-full overflow-hidden">
                <Image
                  src={`/foto/${nama}.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 160px, 30vw"
                  className="object-cover"
                />
              </div>
            </motion.div>
          ))}
          <div className="absolute inset-0 m-auto aspect-square h-fit w-[38%] rounded-2xl bg-white p-[2.4%] shadow-[0_14px_40px_rgb(22_50_31/0.24)]">
            <KodeQr
              tautan={`${situs}/demo/galeri`}
              label={kata(
                "Kode QR untuk mencoba GaleryManten di HP",
                "QR code to try GaleryManten on your phone",
              )}
              className="size-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
