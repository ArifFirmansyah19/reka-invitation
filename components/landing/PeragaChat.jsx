"use client";

import { motion } from "motion/react";
import { useKatalog } from "@/components/Katalog";
import { TANGGAL_CONTOH } from "@/lib/tanggal";
import Sampul from "./Sampul";

const muncul = (i) => ({
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.6 },
  transition: { duration: 0.45, delay: i * 0.55, ease: [0.2, 0.8, 0.2, 1] },
});
const KAMU =
  "max-w-[80%] self-end rounded-2xl rounded-br-sm bg-hijau-lembut px-4 py-2.5 text-hijau-gelap";
const ADMIN =
  "max-w-[80%] self-start rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-tinta";

// Gambaran percakapan saat undangannya dibuatkan admin
export default function PeragaChat() {
  const { tema } = useKatalog();
  const contoh = tema.find((t) => t.id === "bunga") ?? tema[0];
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-2.5 rounded-lg bg-white/10 p-5 leading-snug sm:p-6"
    >
      <motion.p {...muncul(0)} className={KAMU}>
        Ini nama, tanggal, dan fotonya ya.
      </motion.p>
      <motion.p {...muncul(1)} className={ADMIN}>
        Diterima. Kami susun dulu, kamu santai saja.
      </motion.p>
      <motion.div
        {...muncul(2)}
        className={`flex items-center gap-3.5 p-2.5! ${ADMIN}`}
      >
        <span className="block w-14 shrink-0 overflow-hidden rounded">
          <Sampul
            tema={contoh}
            wanita="Naya"
            pria="Raka"
            tanggal={TANGGAL_CONTOH}
          />
        </span>
        <span className="pr-1.5">Ini hasilnya. Sudah pas?</span>
      </motion.div>
      <motion.p {...muncul(3)} className={KAMU}>
        Pas banget! Siap disebar.
      </motion.p>
    </div>
  );
}
