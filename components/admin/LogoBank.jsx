"use client";

import { Search, Upload, X } from "lucide-react";
import { useState } from "react";
import { BANK, KELOMPOK_BANK } from "@/lib/bank";
import { simpanLogoBank } from "./aksi";
import { KOLOM, gayaTombol } from "./gaya";
import { unggahLogo } from "./unggah";

const DAFTAR_LOGO = [...BANK, { id: "qris", nama: "QRIS", jenis: "lain" }];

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
    <li className="relative">
      <label
        className={`grid h-22 cursor-pointer place-items-center rounded border bg-white p-3 text-center transition-colors focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-ceri hover:border-ceri max-lg:rounded-2xl ${berkas ? "border-garis" : "border-dashed border-tepi"} ${proses ? "opacity-50" : ""}`}
      >
        {berkas ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={alamat + berkas}
            alt={`Logo ${b.nama}`}
            className="max-h-12 max-w-full object-contain"
          />
        ) : (
          <span className="leading-tight">
            <span className="block font-semibold">{b.nama}</span>
            <span className="mt-1 inline-flex items-center gap-1 text-sm text-ceri">
              <Upload aria-hidden="true" size={14} />
              {proses ? "Menyimpan" : "Unggah"}
            </span>
          </span>
        )}
        <span className="sr-only">
          {berkas ? "Ganti" : "Unggah"} logo {b.nama}
        </span>
        <input
          type="file"
          accept="image/*"
          disabled={proses}
          data-logo={b.id}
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
          onClick={() =>
            window.confirm(`Hapus logo ${b.nama}?`) &&
            jalankan(async () => null)
          }
          aria-label={`Hapus logo ${b.nama}`}
          className={`absolute top-0 right-0 text-redup ${gayaTombol("ikon")}`}
        >
          <X aria-hidden="true" size={16} />
        </button>
      )}
      <p role="alert" className="text-sm font-semibold text-ceri empty:hidden">
        {kabar}
      </p>
    </li>
  );
}

// Logo langsung tersimpan begitu diunggah, terpisah dari formulir Pengaturan
export default function LogoBank({ logo, alamat }) {
  const [cari, setCari] = useState("");
  const kata = cari.trim().toLowerCase();
  const tampil = DAFTAR_LOGO.filter(
    (b) => !kata || b.nama.toLowerCase().includes(kata) || b.pola?.test(cari),
  );
  return (
    <section className="mt-14 max-w-3xl border-t border-garis pt-8">
      <h2 className="text-xl font-bold tracking-[-0.02em]">
        Logo bank dan dompet digital
      </h2>
      <p className="mt-1 mb-5 max-w-[60ch] text-redup">
        Tampil saat pengantin memilih rekening hadiah, dan di kartu hadiah tema
        Seulanga. Pakai logo berwarna dari situs resminya. Tekan kotaknya untuk
        mengunggah atau mengganti.
      </p>
      <p className="mb-3 font-semibold">
        {DAFTAR_LOGO.filter((b) => logo[b.id]).length} dari {DAFTAR_LOGO.length}{" "}
        sudah ada logonya
      </p>
      <label className="relative mb-6 block">
        <span className="sr-only">Cari bank atau dompet</span>
        <Search
          aria-hidden="true"
          size={19}
          className="absolute top-1/2 left-3.5 -translate-y-1/2 text-redup"
        />
        <input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari bank atau dompet"
          className={`${KOLOM} pl-11!`}
        />
      </label>
      {!tampil.length && <p className="text-redup">Tidak ada yang cocok.</p>}
      {KELOMPOK_BANK.map(([jenis, nama]) => {
        const isi = tampil.filter((b) => b.jenis === jenis);
        return (
          isi.length > 0 && (
            <div key={jenis} className="mb-7">
              <h3 className="mb-3 font-bold">{nama}</h3>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {isi.map((b) => (
                  <Satu key={b.id} b={b} berkas={logo[b.id]} alamat={alamat} />
                ))}
              </ul>
            </div>
          )
        );
      })}
    </section>
  );
}
