"use client";

import { useState } from "react";
import { useKatalog } from "@/components/Katalog";
import { AWALAN_YOUTUBE, saranPengganti } from "@/lib/youtube";
import { FOKUS, TOMBOL_KECIL } from "./gaya";

// Pemberitahuan saat lagu tidak bisa diputar lagi, lengkap dengan pilihan
// penggantinya. Nanti dipakai juga di akun pengguna.
export default function GantiLagu({ idVideo, pesan, daftarGagal, onGanti }) {
  const { lagu } = useKatalog();
  const nilai = AWALAN_YOUTUBE + idVideo;
  const saran = saranPengganti(
    lagu,
    nilai,
    daftarGagal.map((id) => AWALAN_YOUTUBE + id),
  );
  const [pilihan, setPilihan] = useState(saran[0]?.nilai);
  const judul = lagu.find((l) => l.nilai === nilai)?.judul;

  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded bg-ceri-muda p-4 sm:col-span-2"
    >
      <div>
        <p className="text-lg font-bold">
          {judul ? `Lagu “${judul}”` : "Lagu ini"} tidak bisa diputar
        </p>
        <p>{pesan}</p>
      </div>
      <fieldset>
        <legend className="font-semibold">Ganti dengan</legend>
        {saran.map((l) => (
          <label
            key={l.id}
            className="flex min-h-11 cursor-pointer items-center gap-3"
          >
            <input
              type="radio"
              name="lagu-pengganti"
              value={l.nilai}
              checked={pilihan === l.nilai}
              onChange={() => setPilihan(l.nilai)}
              className="size-5 shrink-0 accent-ceri"
            />
            <span>
              {l.judul}
              {l.keterangan && ` (${l.keterangan})`}
            </span>
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        disabled={!pilihan}
        onClick={() => onGanti(pilihan)}
        className={`self-start ${TOMBOL_KECIL} ${FOKUS}`}
      >
        OK, ganti lagu
      </button>
    </div>
  );
}
