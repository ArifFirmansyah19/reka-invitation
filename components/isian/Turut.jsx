"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";

const MAKS = 24;
const SAPAAN = [
  "Keluarga Besar Bapak",
  "Keluarga Besar Ibu",
  "Keluarga Besar",
  "Alm. Bapak",
  "Almh. Ibu",
  "Bapak",
  "Ibu",
  "Saudara",
  "Saudari",
  "Ustaz",
  "Romo",
  "Pendeta",
];
const pisah = (teks) => {
  const sapaan = SAPAAN.find((s) => teks.startsWith(`${s} `));
  return {
    sapaan: sapaan ?? "",
    nama: sapaan ? teks.slice(sapaan.length + 1) : teks,
  };
};
const gabung = (b) =>
  b.nama.trim() ? [b.sapaan, b.nama.trim()].filter(Boolean).join(" ") : "";

// Tersimpan sebagai daftar tulisan biasa, misalnya "Bapak H. Surya"
export default function Turut({ daftar, onUbah }) {
  const [baris, setBaris] = useState(() =>
    (daftar.length ? daftar : [`${SAPAAN[0]} `]).map((t, i) => ({
      id: i,
      ...pisah(t),
    })),
  );
  const ganti = (baru) => {
    setBaris(baru);
    onUbah(baru.map(gabung).filter(Boolean));
  };
  return (
    <>
      <ul className="grid gap-3">
        {baris.map((b, i) => (
          <li
            key={b.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-2 max-sm:rounded-xl max-sm:border max-sm:border-garis max-sm:bg-kabut/45 max-sm:p-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_auto]"
          >
            <select
              aria-label={`Sapaan nama ke-${i + 1}`}
              value={b.sapaan}
              onChange={(e) =>
                ganti(
                  baris.map((x) =>
                    x.id === b.id ? { ...x, sapaan: e.target.value } : x,
                  ),
                )
              }
              className={KOLOM}
            >
              {SAPAAN.map((s) => (
                <option key={s}>{s}</option>
              ))}
              <option value="">Tanpa sapaan</option>
            </select>
            <input
              aria-label={`Nama ke-${i + 1}`}
              maxLength={60}
              autoComplete="off"
              value={b.nama}
              onChange={(e) =>
                ganti(
                  baris.map((x) =>
                    x.id === b.id ? { ...x, nama: e.target.value } : x,
                  ),
                )
              }
              placeholder="Contoh: H. Surya, S.E."
              className={`max-sm:order-3 max-sm:col-span-2 ${KOLOM}`}
            />
            <button
              type="button"
              onClick={() => ganti(baris.filter((x) => x.id !== b.id))}
              aria-label={`Hapus ${gabung(b) || `nama ke-${i + 1}`}`}
              className={`self-center ${gayaTombol("ikon")}`}
            >
              <Trash2 aria-hidden="true" size={19} />
            </button>
          </li>
        ))}
      </ul>
      {baris.length < MAKS && (
        <button
          type="button"
          onClick={() =>
            setBaris([
              ...baris,
              {
                id: Math.max(-1, ...baris.map((b) => b.id)) + 1,
                sapaan: baris.at(-1)?.sapaan ?? SAPAAN[0],
                nama: "",
              },
            ])
          }
          className={`mt-4 max-sm:w-full ${gayaTombol("garis")}`}
        >
          <Plus aria-hidden="true" size={19} />
          Tambah nama
        </button>
      )}
    </>
  );
}
