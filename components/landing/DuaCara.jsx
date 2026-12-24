"use client";

import Link from "next/link";
import { useKatalog } from "@/components/Katalog";
import PeragaChat from "./PeragaChat";
import PeragaEdit from "./PeragaEdit";
import { TOMBOL_GELAP, FOKUS, FOKUS_TERANG, TOMBOL_TERANG } from "./gaya";
import Ringkas from "./Ringkas";

const SENDIRI = [
  "Pilih tema yang kamu suka.",
  <Ringkas key="isi" hp="Isi nama, foto, dan acaranya.">
    Isi nama, foto, dan acaranya. Hasilnya langsung terlihat.
  </Ringkas>,
  "Bayar, lalu sebar ke tamu.",
];
const ADMIN = [
  "Kirim datanya lewat chat.",
  "Admin yang menyusun undangannya.",
  <Ringkas key="cek" hp="Cek hasilnya, lalu sebar.">
    Cek hasilnya, minta revisi kalau perlu, lalu sebar.
  </Ringkas>,
];

function Langkah({ daftar }) {
  return (
    <ol className="text-lg lg:text-lg">
      {daftar.map((isi, i) => (
        <li
          key={i}
          className="flex gap-4 border-t-[1.5px] border-current/30 py-3.5"
        >
          <span className="w-5 shrink-0 font-extrabold">{i + 1}</span>
          <span>{isi}</span>
        </li>
      ))}
    </ol>
  );
}

const SISI =
  "flex min-w-0 flex-col gap-8 px-5 py-14 md:px-10 lg:py-24 lg:first:pl-[max(60px,calc((100vw-1200px)/2))] lg:first:pr-16 lg:last:pr-[max(60px,calc((100vw-1200px)/2))] lg:last:pl-16";
const JUDUL_SISI =
  "text-[clamp(38px,4.6vw,68px)] leading-none font-extrabold tracking-[-0.045em]";

export default function DuaCara({ onChat }) {
  const awal = useKatalog().paket.find((p) => p.dibuatkan_admin);
  return (
    <section
      id="cara"
      aria-label="Dua cara membuat undangan"
      className="grid grid-cols-1 md:grid-cols-2"
    >
      <div className={`${SISI} bg-kuning`}>
        <h2 className={JUDUL_SISI}>
          Suka mengatur
          <br />
          sendiri?
        </h2>
        <PeragaEdit />
        <Langkah daftar={SENDIRI} />
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-4">
          <Link href="/coba" className={`${TOMBOL_GELAP} ${FOKUS}`}>
            Coba isi sekarang
          </Link>
          <p className="font-semibold">Bisa di semua kelas.</p>
        </div>
      </div>
      <div className={`${SISI} bg-hijau-gelap text-white`}>
        <h2 className={JUDUL_SISI}>
          Mau terima
          <br />
          beres saja?
        </h2>
        <PeragaChat />
        <Langkah daftar={ADMIN} />
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-4">
          <button
            type="button"
            onClick={onChat}
            className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}
          >
            Titip ke admin
          </button>
          {awal && (
            <p className="font-semibold">Mulai dari kelas {awal.nama}.</p>
          )}
        </div>
      </div>
    </section>
  );
}
