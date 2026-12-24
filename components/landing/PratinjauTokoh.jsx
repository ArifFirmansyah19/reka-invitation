"use client";

import Link from "next/link";
import { useState } from "react";
import PilihTokoh from "@/components/undangan/PilihTokoh";
import { TOKOH_AWAL, tokohKeAlamat } from "@/lib/tokoh";
import Sampul from "./Sampul";
import { FOKUS, FOKUS_TERANG } from "./gaya";

// Pratinjau tema tanpa foto di halaman detailnya: tokohnya bisa langsung dicoba
export default function PratinjauTokoh({ tema, pasangan }) {
  const [tokoh, setTokoh] = useState(TOKOH_AWAL);
  const alamat = `/demo/${tema.id}?tokoh=${tokohKeAlamat(tokoh)}`;
  return (
    <div className="grid w-[min(78vw,320px)] gap-5">
      <Link
        href={alamat}
        aria-label={`Lihat sampul ${tema.nama} dengan tokoh ini`}
        className={`block overflow-hidden rounded-[30px] border-[7px] border-[#0E0B0C] ${FOKUS_TERANG}`}
      >
        <Sampul
          hidup
          tema={tema}
          tokoh={tokoh}
          lubang={tema.gelap}
          {...pasangan}
        />
      </Link>
      <div className="rounded-2xl bg-white p-4 text-tinta">
        <PilihTokoh tokoh={tokoh} onPilih={setTokoh} />
        <Link
          href={alamat}
          className={`mt-4 flex min-h-12 items-center justify-center rounded bg-tinta px-4 font-bold text-white max-lg:rounded-full ${FOKUS}`}
        >
          Lihat satu layar penuh
        </Link>
      </div>
    </div>
  );
}
