"use client";

import { useState } from "react";
import { BANK } from "@/lib/bank";
import { simpanLogoBank } from "./aksi";
import { gayaTombol } from "./gaya";
import { unggahLogo } from "./unggah";

const DAFTAR_LOGO = [...BANK, { id: "qris", nama: "QRIS" }];

function Satu({ b, berkas, alamat }) {
  const [proses, setProses] = useState(false);
  const [kabar, setKabar] = useState("");
  const jalankan = async (tugas) => {
    setProses(true);
    setKabar("");
    try {
      const hasil = await simpanLogoBank(b.id, await tugas());
      setKabar(hasil.galat ?? "");
    } catch (galat) {
      setKabar(galat.message);
    }
    setProses(false);
  };
  return (
    <li>
      <div className="grid h-20 place-items-center rounded border border-garis bg-white p-3 text-center max-lg:rounded-2xl">
        {berkas ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={alamat + berkas}
            alt={`Logo ${b.nama}`}
            className="max-h-12 max-w-full object-contain"
          />
        ) : (
          <span className="text-sm text-redup">{b.nama}</span>
        )}
      </div>
      <div className="flex flex-wrap gap-x-4">
        <label
          className={`${gayaTombol("teks")} focus-within:outline-3 ${proses ? "opacity-60" : ""}`}
        >
          {proses ? "Menyimpan" : berkas ? "Ganti" : "Unggah"}
          <span className="sr-only"> logo {b.nama}</span>
          <input
            type="file"
            accept="image/*"
            disabled={proses}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files[0];
              e.target.value = "";
              if (file) jalankan(() => unggahLogo(file));
            }}
          />
        </label>
        {berkas && (
          <button
            type="button"
            disabled={proses}
            onClick={() => jalankan(async () => null)}
            aria-label={`Hapus logo ${b.nama}`}
            className={gayaTombol("teks")}
          >
            Hapus
          </button>
        )}
      </div>
      <p role="alert" className="text-sm font-semibold text-ceri empty:hidden">
        {kabar}
      </p>
    </li>
  );
}

// Logo langsung tersimpan begitu diunggah, terpisah dari formulir Pengaturan
export default function LogoBank({ logo, alamat }) {
  return (
    <section className="mt-14 max-w-3xl border-t border-garis pt-8">
      <h2 className="text-xl font-bold tracking-[-0.02em]">
        Logo bank dan dompet digital
      </h2>
      <p className="mt-1 mb-5 max-w-[60ch] text-redup">
        Tampil di kartu hadiah pada undangan tema Seulanga. Pakai logo berwarna
        dari situs resminya. Yang belum diunggah ditulis namanya saja.
      </p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        {DAFTAR_LOGO.map((b) => (
          <Satu key={b.id} b={b} berkas={logo[b.id]} alamat={alamat} />
        ))}
      </ul>
    </section>
  );
}
