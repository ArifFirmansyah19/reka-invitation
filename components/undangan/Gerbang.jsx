"use client";

import { motion } from "motion/react";
import GambarTema from "./GambarTema";

const ASET = "/tema/regol";
const Gambar = ({ nama, className }) => (
  <GambarTema src={`${ASET}/${nama}.webp`} alt="" className={className} />
);

// sisi -1 daun pintu kiri, 1 kanan. Pintunya membuka ke dalam.
export const putarPintu = (sisi, sudut) => -sisi * sudut;

// Regol tema Regol, mengisi kotak 9:16. Pintunya benar-benar berputar 3D.
// foto: tampil di balik pintu. gerak(sisi): pengaturan gerak tiap daun pintu.
export default function Gerbang({ foto, gerak }) {
  return (
    <>
      <div className="absolute top-[20%] right-[24.5%] bottom-[17%] left-[24.5%] bg-[color:var(--w-b97a2e,#B97A2E)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,var(--w-fff3cf,#FFF3CF),#F2C877_55%,var(--w-b97a2e,#B97A2E))] motion-safe:animate-nyala" />
        {/* Mulai di bawah ukiran atas supaya wajahnya tidak tertutup */}
        {foto && (
          <div
            className="absolute inset-x-0 top-[23%] bottom-0 bg-cover"
            style={
              typeof foto === "string"
                ? { background: foto }
                : {
                    backgroundImage: `url("${foto.url}")`,
                    backgroundPosition: foto.posisi,
                  }
            }
          />
        )}
      </div>
      <div className="absolute top-[34.4%] left-1/4 h-[48.2%] w-1/2 [perspective:150cqi]">
        {[-1, 1].map((sisi) => (
          <motion.div
            key={sisi}
            className={`absolute inset-y-0 w-1/2 ${sisi < 0 ? "left-0 origin-left" : "right-0 origin-right"}`}
            {...gerak(sisi)}
          >
            <Gambar
              nama="pintu"
              className={`size-full max-w-none ${sisi > 0 ? "-scale-x-100" : ""}`}
            />
          </motion.div>
        ))}
      </div>
      <Gambar nama="tembok" className="absolute inset-0 size-full max-w-none" />
      <Gambar nama="rambat" className="absolute inset-0 size-full max-w-none" />
    </>
  );
}
