"use client";

import { useState } from "react";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { barisTulisan, pasangTulisan, tulisanBawaan } from "@/lib/susunan";
import { uraiTanggal } from "@/lib/tanggal";
import MiniStrip from "./MiniStrip";

// Mengganti nama dan tiap baris tulisan di template. nilai berbentuk
// { wanita, pria, teks: { idTemplate: [tulisan atau null] } }. null berarti
// memakai tulisan bawaannya, dan teks kosong berarti barisnya dihilangkan.
export default function UbahTulisan({
  semua,
  pasangan,
  nilai,
  onUbah,
  denganNama = true,
  denganContoh = true,
}) {
  const [id, setId] = useState(semua[0].id);
  const b = semua.find((x) => x.id === id) ?? semua[0];
  const dipakai = {
    ...pasangan,
    wanita: nilai.wanita || pasangan.wanita,
    pria: nilai.pria || pasangan.pria,
  };
  const bawaan = tulisanBawaan(pasangTulisan([b], nilai)[0], {
    judul: `${dipakai.wanita} & ${dipakai.pria}`,
    tanggal: uraiTanggal(pasangan.tanggal).pendek,
  });
  const milik = nilai.teks?.[b.id];
  const baris = barisTulisan(b)
    .map((t, i) => ({ i, y: t.y ?? i }))
    .sort((p, q) => p.y - q.y);

  const simpan = (isi) => {
    const teks = { ...nilai.teks };
    if (isi?.some((x) => x !== null)) teks[b.id] = isi;
    else delete teks[b.id];
    onUbah({ ...nilai, teks });
  };
  const ganti = (i, tulisan) =>
    simpan(
      bawaan.map((asli, k) =>
        k !== i ? (milik?.[k] ?? null) : tulisan === asli ? null : tulisan,
      ),
    );

  return (
    <div className="grid gap-5">
      {denganNama && (
        <div className="grid grid-cols-2 gap-3">
          {[
            ["wanita", "Nama pertama"],
            ["pria", "Nama kedua"],
          ].map(([kunci, label]) => (
            <Kolom key={kunci} label={label}>
              <input
                value={nilai[kunci] ?? pasangan[kunci]}
                maxLength={40}
                autoComplete="off"
                onChange={(e) => onUbah({ ...nilai, [kunci]: e.target.value })}
                className={KOLOM}
              />
            </Kolom>
          ))}
        </div>
      )}
      {semua.length > 1 && (
        <div
          role="group"
          aria-label="Template yang diubah"
          className="flex flex-wrap gap-2"
        >
          {semua.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={x.id === b.id}
              onClick={() => setId(x.id)}
              className={`min-h-11 cursor-pointer rounded-full border-[1.5px] px-4 font-semibold ${FOKUS} ${x.id === b.id ? "border-tinta bg-tinta text-white" : "border-tepi"}`}
            >
              {x.nama}
            </button>
          ))}
        </div>
      )}
      <div
        className={
          denganContoh
            ? "grid grid-cols-[minmax(110px,2fr)_3fr] items-start gap-4 sm:gap-7"
            : ""
        }
      >
        {denganContoh && (
          <div className="sticky top-20 lg:max-w-45">
            <MiniStrip
              bingkai={pasangTulisan([b], nilai)[0]}
              pasangan={dipakai}
              pas
            />
          </div>
        )}
        <div className="grid min-w-0 gap-3">
          {baris.map(({ i }, urut) => (
            <Kolom key={`${b.id}-${i}`} label={`Tulisan ${urut + 1}`}>
              <input
                value={milik?.[i] ?? bawaan[i]}
                maxLength={60}
                autoComplete="off"
                placeholder="Kosong, tidak ditampilkan"
                onChange={(e) => ganti(i, e.target.value)}
                className={KOLOM}
              />
            </Kolom>
          ))}
          {milik && (
            <button
              type="button"
              onClick={() => simpan(null)}
              className={`justify-self-start ${gayaTombol("teks")}`}
            >
              Kembalikan tulisan awal
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
