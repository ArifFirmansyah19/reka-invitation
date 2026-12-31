"use client";

import {
  Check,
  ChevronRight,
  ImageUp,
  Trash2,
  TriangleAlert,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";
import { FormAksi, Jendela } from "@/components/admin/Formulir";
import IkonWa from "@/components/IkonWa";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { batalkanSaya } from "./aksi";

const PILIHAN = [
  {
    id: "bukti",
    nama: "Kirim bukti lagi",
    ket: "Sudah transfer, cukup ganti fotonya",
    Ikon: ImageUp,
  },
  {
    id: "ulang",
    nama: "Bayar ulang",
    ket: "Belum transfer, atau transfernya gagal",
    Ikon: Wallet,
  },
];

// tambahan: nama tambahan yang dibayar sendiri, kosong untuk undangan
function YakinBatal({ u, untuk, tambahan, kontak, onTutup }) {
  const [paham, setPaham] = useState(false);
  const akibat = tambahan
    ? [`${tambahan} dilepas dari undanganmu.`, "Undanganmu sendiri tetap aman."]
    : [
        "Undangannya tidak bisa dibayar atau ditayangkan.",
        "Tambahan yang ikut dipesan juga batal.",
        "Hanya admin yang bisa membukanya lagi.",
      ];
  return (
    <Jendela
      judul={tambahan ? `Batalkan ${tambahan}?` : "Batalkan pesanan ini?"}
      onTutup={onTutup}
    >
      <ul className="grid gap-2">
        {akibat.map((a) => (
          <li key={a} className="flex gap-2.5">
            <X
              aria-hidden="true"
              size={20}
              strokeWidth={2.6}
              className="mt-0.5 shrink-0 text-ceri"
            />
            {a}
          </li>
        ))}
      </ul>
      <div className="mt-5 flex gap-3 rounded-2xl bg-kuning-muda p-4 text-kuning-tua">
        <TriangleAlert
          aria-hidden="true"
          size={22}
          className="mt-0.5 shrink-0"
        />
        <div>
          <p>
            <strong>Sudah telanjur transfer?</strong> Jangan dibatalkan dulu.
            Tanya admin supaya uangmu dicek.
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {kontak.map((k) => (
              <a
                key={k.href}
                href={k.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center gap-1.5 rounded font-bold ${FOKUS}`}
              >
                <IkonWa className="size-5.5 shrink-0" />
                {k.nama}
              </a>
            ))}
          </p>
        </div>
      </div>
      <label className="mt-5 flex min-h-13 cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-garis px-4 py-2 font-semibold has-checked:border-ceri has-checked:bg-ceri-muda has-focus-visible:outline-3 has-focus-visible:outline-ceri">
        <input
          type="checkbox"
          checked={paham}
          onChange={(e) => setPaham(e.target.checked)}
          className="size-6 shrink-0 accent-ceri"
        />
        Aku paham dan tetap mau membatalkan
      </label>
      <FormAksi
        aksi={batalkanSaya}
        tombol="Ya, batalkan"
        proses="Membatalkan"
        terkunci={!paham}
      >
        <input type="hidden" name="id" value={u.id} />
        <input type="hidden" name="untuk" value={untuk} />
      </FormAksi>
      <button
        type="button"
        onClick={onTutup}
        className={`mt-2.5 max-lg:w-full ${gayaTombol("garis")}`}
      >
        Tidak jadi
      </button>
    </Jendela>
  );
}

// Bukti terakhir ditolak admin. pilih: "bukti", "ulang", atau kosong.
export default function Ditolak({
  u,
  alasan,
  untuk,
  tambahan,
  kontak,
  pilih,
  onPilih,
}) {
  const [batal, setBatal] = useState(false);
  return (
    <section
      aria-labelledby="judul-ditolak"
      className="mb-4 rounded-2xl bg-white p-5 lg:rounded lg:border lg:border-garis lg:p-8"
    >
      <div className="mx-auto max-w-xl">
        <span className="mx-auto grid size-18 place-items-center rounded-full bg-ceri-muda text-ceri">
          <X aria-hidden="true" size={36} strokeWidth={2.6} />
        </span>
        <h1
          id="judul-ditolak"
          className="mt-4 text-center text-[26px] leading-tight font-bold tracking-[-0.03em] text-balance"
        >
          Bukti bayarmu ditolak
        </h1>
        {alasan && (
          <div className="mt-4 rounded-xl bg-ceri-muda px-4 py-3">
            <p className="text-sm text-redup">Kata admin</p>
            <p className="font-semibold wrap-anywhere">{alasan}</p>
          </div>
        )}
        <div
          role="group"
          aria-label="Pilih langkah"
          className="mt-5 grid gap-2.5"
        >
          {PILIHAN.map(({ id, nama, ket, Ikon }) => {
            const ini = pilih === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={ini}
                onClick={() => onPilih(id)}
                className={`flex w-full cursor-pointer items-center gap-3.5 rounded-xl border-2 p-3.5 text-left transition-colors ${FOKUS} ${ini ? "border-ceri bg-ceri-muda/50" : "border-garis hover:border-tepi"}`}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ceri-muda text-ceri">
                  <Ikon aria-hidden="true" size={22} />
                </span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block font-bold">{nama}</span>
                  <span className="text-sm text-redup">{ket}</span>
                </span>
                {ini ? (
                  <Check
                    aria-hidden="true"
                    size={20}
                    strokeWidth={3}
                    className="shrink-0 text-ceri"
                  />
                ) : (
                  <ChevronRight
                    aria-hidden="true"
                    size={20}
                    className="shrink-0 text-redup"
                  />
                )}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setBatal(true)}
          className={`mx-auto mt-3 flex min-h-12 cursor-pointer items-center gap-2 rounded-xl px-4 font-semibold text-redup hover:text-ceri ${FOKUS}`}
        >
          <Trash2 aria-hidden="true" size={18} />
          {tambahan ? `Batalkan ${tambahan}` : "Batalkan pesanan"}
        </button>
      </div>
      {batal && (
        <YakinBatal
          u={u}
          untuk={untuk}
          tambahan={tambahan}
          kontak={kontak}
          onTutup={() => setBatal(false)}
        />
      )}
    </section>
  );
}
