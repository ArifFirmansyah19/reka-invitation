"use client";

import Link from "next/link";
import { useState } from "react";
import { useKatalog } from "@/components/Katalog";
import { useKata } from "@/lib/bahasa";
import PeragaChat from "./PeragaChat";
import PeragaEdit from "./PeragaEdit";
import {
  FOKUS,
  FOKUS_TERANG,
  TAUTAN,
  TOMBOL_GELAP,
  TOMBOL_TERANG,
} from "./gaya";
import Ringkas from "./Ringkas";

const sendiri = (kata) => [
  kata("Pilih tema yang kamu suka.", "Pick a theme you love."),
  <Ringkas
    key="isi"
    hp={kata("Isi nama, foto, dan acaranya.", "Add names, photos, and events.")}
  >
    {kata(
      "Isi nama, foto, dan acaranya. Hasilnya langsung terlihat.",
      "Add names, photos, and events. You see the result right away.",
    )}
  </Ringkas>,
  kata("Bayar, lalu sebar ke tamu.", "Pay, then share it with your guests."),
];
const titip = (kata) => [
  kata("Kirim datanya lewat chat.", "Send us the details by chat."),
  kata("Admin yang menyusun undangannya.", "Our team builds the invitation."),
  <Ringkas
    key="cek"
    hp={kata("Cek hasilnya, lalu sebar.", "Check it, then share.")}
  >
    {kata(
      "Cek hasilnya, minta revisi kalau perlu, lalu sebar.",
      "Check it, ask for changes if needed, then share.",
    )}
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
  "flex min-w-0 flex-col gap-8 px-5 py-14 max-md:pt-7 md:px-10 lg:py-24 lg:first:pl-[max(60px,calc((100vw-1200px)/2))] lg:first:pr-16 lg:last:pr-[max(60px,calc((100vw-1200px)/2))] lg:last:pl-16";
const JUDUL_SISI =
  "text-[clamp(38px,4.6vw,68px)] leading-none font-extrabold tracking-[-0.045em]";

export default function DuaCara({ onChat }) {
  const kata = useKata();
  const CARA = [
    kata("Isi sendiri", "Do it myself"),
    kata("Dibuatkan admin", "Done for me"),
  ];
  // Di HP cukup satu cara yang tampil, supaya halamannya tidak panjang
  const [sisi, setSisi] = useState(0);
  const tampil = (i) => (i === sisi ? "" : "max-md:hidden");
  const { paket } = useKatalog();
  const awal = paket.find((p) => p.dibuatkan_admin);
  const semuaBisa = paket.every((p) => p.dibuatkan_admin);
  return (
    <section
      id="cara"
      aria-label={kata("Dua cara membuat undangan", "Two ways to order")}
    >
      <div
        className={`px-5 pt-12 md:hidden ${sisi ? "bg-hijau-gelap text-white" : "bg-kuning"}`}
      >
        <div
          role="group"
          aria-label="Pilih cara membuat"
          className="grid grid-cols-2 gap-1 rounded-xl border-[1.5px] border-current p-1"
        >
          {CARA.map((nama, i) => (
            <button
              key={nama}
              type="button"
              aria-pressed={i === sisi}
              onClick={() => setSisi(i)}
              className={`min-h-11 cursor-pointer rounded-lg px-2 leading-tight font-bold transition-colors ${sisi ? FOKUS_TERANG : FOKUS} ${i !== sisi ? "" : sisi ? "bg-white text-tinta" : "bg-tinta text-white"}`}
            >
              {nama}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className={`${SISI} ${tampil(0)} bg-kuning`}>
          <h2 className={JUDUL_SISI}>
            {kata("Suka mengatur", "Like doing it")}
            <br />
            {kata("sendiri?", "yourself?")}
          </h2>
          <PeragaEdit />
          <Langkah daftar={sendiri(kata)} />
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-4">
            <Link href="/coba" className={`${TOMBOL_GELAP} ${FOKUS}`}>
              {kata("Coba isi sekarang", "Start filling it in")}
            </Link>
            <Link href="/cara-pesan" className={`${TAUTAN} ${FOKUS}`}>
              {kata("Lihat cara pesan", "See every step")}
            </Link>
            <p className="font-semibold">
              {kata("Bisa di semua paket.", "Available in every package.")}
            </p>
          </div>
        </div>
        <div className={`${SISI} ${tampil(1)} bg-hijau-gelap text-white`}>
          <h2 className={JUDUL_SISI}>
            {kata("Mau terima", "Rather leave")}
            <br />
            {kata("beres saja?", "it to us?")}
          </h2>
          <PeragaChat />
          <Langkah daftar={titip(kata)} />
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-4">
            <button
              type="button"
              onClick={onChat}
              className={`${TOMBOL_TERANG} ${FOKUS_TERANG}`}
            >
              {kata("Titip ke admin", "Talk to our team")}
            </button>
            {awal && (
              <p className="font-semibold">
                {semuaBisa
                  ? kata("Bisa di semua paket.", "Available in every package.")
                  : kata(
                      `Mulai dari paket ${awal.nama}.`,
                      `From the ${awal.nama} package.`,
                    )}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
