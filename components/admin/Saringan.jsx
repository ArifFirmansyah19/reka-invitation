"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { Kosong, STATUS } from "./Bagian";
import { DAFTAR } from "./gaya";

// Pencarian dan tombol status di atas daftar. Tiap butir: { kunci, status,
// kata (teks yang dicari), isi (tampilannya) }. kartu: isinya sudah berupa kartu.
export default function Saringan({
  butir,
  status: pilihanStatus,
  awal,
  kosong,
  kartu = false,
}) {
  const semua = ["semua", ...pilihanStatus];
  const [status, setStatus] = useState(semua.includes(awal) ? awal : "semua");
  const [cari, setCari] = useState("");
  const kata = cari.trim().toLowerCase();
  const jumlah = (s) =>
    s === "semua" ? butir.length : butir.filter((b) => b.status === s).length;
  const hasil = butir.filter(
    (b) =>
      (status === "semua" || b.status === status) &&
      b.kata.toLowerCase().includes(kata),
  );
  if (!butir.length) return <Kosong>{kosong}</Kosong>;
  return (
    <>
      <label className="relative mb-4 block lg:max-w-md">
        <span className="sr-only">Cari</span>
        <Search
          aria-hidden="true"
          size={19}
          className="absolute top-1/2 left-3.5 -translate-y-1/2 text-redup"
        />
        <input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari nama, email, atau nomor"
          className={`h-12 w-full rounded border-[1.5px] border-tepi bg-white pr-3 pl-11 max-lg:rounded-full max-lg:border placeholder:text-redup ${FOKUS}`}
        />
      </label>
      <div className="-mx-4 mb-5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0">
        {semua.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={status === s}
            onClick={() => setStatus(s)}
            className={`min-h-11 shrink-0 max-lg:rounded-full max-lg:border ${pilihan(status === s)} ${FOKUS}`}
          >
            {s === "semua" ? "Semua" : STATUS[s].nama} ({jumlah(s)})
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {hasil.length} ditampilkan
      </p>
      {hasil.length ? (
        <ul className={kartu ? "grid gap-4 xl:grid-cols-2" : DAFTAR}>
          {hasil.map((b) => (
            <li
              key={b.kunci}
              className={kartu ? "min-w-0" : "border-b border-garis"}
            >
              {b.isi}
            </li>
          ))}
        </ul>
      ) : (
        <Kosong>Tidak ada yang cocok. Coba kata lain atau pilih Semua.</Kosong>
      )}
    </>
  );
}
