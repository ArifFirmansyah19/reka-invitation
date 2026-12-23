"use client";

import { motion } from "motion/react";

const ASET = "/tema/tamansari";
const Gambar = ({ nama, className }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`${ASET}/${nama}.webp`} alt="" className={className} />
);

const LAPIS = [
  { id: "joglo", gambar: "joglo", kotak: "top-[40%] left-[18.5%] w-[63%]" },
  {
    id: "pohon-kiri",
    gambar: "beringin",
    kotak: "top-[-3%] left-[-12%] w-[62%]",
  },
  {
    id: "pohon-kanan",
    gambar: "beringin",
    kotak: "top-[-3%] right-[-12%] w-[62%]",
    balik: true,
  },
  { id: "foto" },
  {
    id: "kijang-kiri",
    gambar: "kijang",
    kotak: "top-[54%] left-[2%] w-[25%]",
  },
  {
    id: "kijang-kanan",
    gambar: "kijang",
    kotak: "top-[54%] right-[2%] w-[25%]",
    balik: true,
  },
  { id: "semak", gambar: "semak", kotak: "inset-x-[-2%] bottom-[-1%]" },
];

// Tidak berayun bersamaan, supaya terasa seperti kena angin
const JEDA = {
  joglo: "animate-none!",
  "pohon-kiri": "",
  "pohon-kanan": "[animation-delay:-2.6s]",
  "kijang-kiri": "[animation-duration:4.4s]",
  "kijang-kanan": "[animation-delay:-1.8s] [animation-duration:4.8s]",
  semak: "[animation-delay:-3.4s] [animation-duration:5.2s]",
};

// Pemandangan tema Taman Sari, mengisi kotak 9:16. Tiap lapisnya terpisah,
// jadi gerak(id) bisa menggesernya sendiri-sendiri.
export default function Taman({ foto, gerak = () => ({}) }) {
  return (
    <>
      <Gambar nama="latar" className="absolute inset-0 size-full max-w-none" />
      {LAPIS.map(({ id, gambar, kotak, balik }) =>
        gambar ? (
          <motion.div key={id} className={`absolute ${kotak}`} {...gerak(id)}>
            <Gambar
              nama={gambar}
              className={`w-full max-w-none origin-bottom motion-safe:animate-ayun ${JEDA[id]} ${balik ? "-scale-x-100" : ""}`}
            />
          </motion.div>
        ) : (
          foto && (
            <motion.div
              key={id}
              className="absolute top-[15%] left-1/4 h-[49%] w-1/2 rounded-t-full bg-[#FBF1DF] p-[1.6cqi] shadow-[0_2cqi_6cqi_rgb(60_40_20/0.35)] outline-[0.5cqi] outline-offset-[1.2cqi] outline-[#B98A4A]"
              {...gerak(id)}
            >
              <div
                role="img"
                aria-label="Foto pasangan"
                className="size-full rounded-t-full bg-cover"
                style={
                  typeof foto === "string"
                    ? { background: foto }
                    : {
                        backgroundImage: `url("${foto.url}")`,
                        backgroundPosition: foto.posisi,
                      }
                }
              />
            </motion.div>
          )
        ),
      )}
    </>
  );
}
