"use client";

import Link from "next/link";
import { TombolAksi } from "@/components/admin/Formulir";
import { mintaFormulir } from "@/components/formulir/aksi";
import { FOKUS } from "@/components/landing/gaya";

const LANGKAH = [
  ["Isi formulir", "Nama, acara, alamat, dan foto. Sekali saja."],
  ["Terkirim ke admin", "WhatsApp admin terbuka sendiri setelah kamu kirim."],
  ["Terima jadi", "Admin menyusun, lalu undangannya masuk ke akunmu."],
];

export default function MintaDibuatkan({ idTema = "" }) {
  return (
    <section className="max-w-2xl rounded-3xl bg-white p-5 lg:rounded-lg lg:border lg:border-garis lg:p-8">
      <h2 className="text-2xl leading-tight font-bold tracking-[-0.03em]">
        Kamu isi datanya, admin yang membuat
      </h2>
      <ol className="mt-5 grid gap-4">
        {LANGKAH.map(([nama, ket], i) => (
          <li key={nama} className="flex gap-3.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-ceri-muda font-bold text-ceri"
            >
              {i + 1}
            </span>
            <span className="leading-snug">
              <span className="block font-bold">{nama}</span>
              <span className="text-redup">{ket}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-redup">
        Harga dan cara bayarnya disepakati dengan admin.
      </p>
      <div className="mt-5 max-sm:[&_:is(form,button)]:w-full">
        <TombolAksi
          aksi={mintaFormulir}
          data={{ tema_id: idTema }}
          gaya="utama"
        >
          Isi formulirnya
        </TombolAksi>
      </div>
      <Link
        href="/user/buat"
        className={`mt-3 inline-flex min-h-11 items-center font-semibold text-ceri ${FOKUS}`}
      >
        Isi sendiri saja
      </Link>
    </section>
  );
}
