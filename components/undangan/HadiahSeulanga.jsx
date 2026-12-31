"use client";

import { Judul, muncul } from "./BagianSeulanga";
import KartuHadiah from "./KartuHadiah";
import gaya from "./Rumoh.module.css";

export default function LoveGift({ tema, data }) {
  if (!data.amplop?.length) return null;
  return (
    <section className="px-6 py-10">
      <Judul tema={tema}>Love Gift</Judul>
      <p className="mx-auto mt-3 max-w-[32ch] text-center text-balance">
        Doa restumu sudah cukup. Kalau ingin mengirim hadiah, bisa lewat sini.
      </p>
      <KartuHadiah
        amplop={data.amplop}
        ukiran={gaya.kartu}
        namaKelas="font-[family-name:var(--font-garamond)] text-[19px] text-[color:var(--w-f0dcae,#F0DCAE)]"
        gerak={(i) => muncul(i * 0.1)}
        className="mx-auto mt-6"
      />
    </section>
  );
}
