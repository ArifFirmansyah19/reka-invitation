"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import Konfeti from "@/components/Konfeti";
import { Berhasil } from "@/components/coba/SimpanDraf";
import { rupiah } from "@/lib/paket";
import { Jendela } from "./Formulir";
import { prosesBukti } from "./aksi";
import { TOMBOL_HIJAU, gayaTombol } from "./gaya";

// Dua hal yang harus dicocokkan sendiri di rekening, baru bisa dilanjutkan
export default function TerimaBukti({ b, pasangan, onTutup, onBerhasil }) {
  const [cocok, setCocok] = useState([]);
  const [hasil, kirim, menunggu] = useActionState(async (lama, isi) => {
    const baru = await prosesBukti(lama, isi);
    if (baru?.pesan) onBerhasil();
    return baru;
  }, null);
  const cek = [
    ["masuk", <>Uangnya sudah masuk ke {b.tujuan}</>],
    ["pas", <>Jumlahnya pas {rupiah(b.jumlah)}</>],
  ];
  return (
    <Jendela judul="Uangnya benar sudah masuk?" onTutup={onTutup}>
      <div className="rounded-2xl bg-hijau-muda p-5 text-center text-hijau-tua">
        <p>{pasangan}</p>
        <p className="text-4xl font-extrabold tracking-[-0.035em]">
          {rupiah(b.jumlah)}
        </p>
      </div>
      <p className="mt-5 mb-2.5 font-semibold">
        Buka rekeningmu dulu, lalu cocokkan:
      </p>
      <div className="grid gap-2.5">
        {cek.map(([id, isi]) => (
          <label
            key={id}
            className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-garis px-4 py-2 leading-snug font-semibold has-checked:border-hijau has-checked:bg-hijau-muda has-focus-visible:outline-3 has-focus-visible:outline-ceri"
          >
            <input
              type="checkbox"
              checked={cocok.includes(id)}
              onChange={(e) =>
                setCocok(
                  e.target.checked
                    ? [...cocok, id]
                    : cocok.filter((x) => x !== id),
                )
              }
              className="size-6 shrink-0 accent-hijau"
            />
            <span className="min-w-0 wrap-anywhere">{isi}</span>
          </label>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const isi = new FormData();
          isi.set("id", b.id);
          isi.set("tindakan", "terima");
          startTransition(() => kirim(isi));
        }}
        className="mt-6 grid gap-2.5 sm:grid-cols-2"
      >
        <button
          type="submit"
          disabled={menunggu || cocok.length < cek.length}
          className={TOMBOL_HIJAU}
        >
          {menunggu ? "Mencatat" : "Ya, lanjutkan"}
        </button>
        <button
          type="button"
          onClick={onTutup}
          className={`sm:order-first sm:min-h-14 ${gayaTombol("garis")}`}
        >
          Belum masuk
        </button>
        <p
          role="alert"
          className="font-semibold text-ceri empty:hidden sm:col-span-2"
        >
          {hasil?.galat}
        </p>
      </form>
    </Jendela>
  );
}

export function SudahDiterima({ b, pasangan, onTutup }) {
  return (
    <Jendela judul="Pembayaran diterima" onTutup={onTutup}>
      <Konfeti />
      <div className="text-center">
        <Berhasil />
        <p className="mt-2 text-4xl font-extrabold tracking-[-0.035em]">
          {rupiah(b.jumlah)}
        </p>
        <p className="mt-1 text-lg font-bold">{pasangan} sudah lunas!</p>
        <p className="mx-auto mt-1.5 max-w-[36ch] text-pretty text-redup">
          Invoicenya terbit, dan pelanggan langsung dikabari.
        </p>
      </div>
      <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          autoFocus
          onClick={onTutup}
          className={TOMBOL_HIJAU}
        >
          Selesai
        </button>
        <Link
          href={`/admin/pesanan/${b.pesanan.nomor}`}
          className={`sm:order-first sm:min-h-14 ${gayaTombol("garis")}`}
        >
          Lihat pesanan
        </Link>
      </div>
    </Jendela>
  );
}
