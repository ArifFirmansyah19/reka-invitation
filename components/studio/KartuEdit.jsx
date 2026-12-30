"use client";

import { PenLine } from "lucide-react";
import Link from "next/link";
import Sampul from "@/components/landing/Sampul";
import { FOKUS } from "@/components/landing/gaya";
import { gayaTombol } from "@/components/admin/gaya";
import { untukSampul } from "@/lib/useDraf";

// Pintu masuk ke Studio dari halaman detail undangan
export default function KartuEdit({ href, u, tema, alamatFoto }) {
  const alamat = (f) =>
    f && { ...f, url: f.url.startsWith("/") ? f.url : alamatFoto + f.url };
  const { utama, galeri = [] } = u.isi.foto ?? {};
  const pasangan = untukSampul({
    ...u,
    isi: { foto: { utama: alamat(utama), galeri: galeri.map(alamat) } },
  });
  return (
    <section
      id="edit"
      className="flex items-center gap-5 rounded-2xl bg-white p-4 lg:gap-7 lg:rounded lg:border lg:border-garis lg:p-6"
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className={`block w-26 shrink-0 overflow-hidden rounded-xl sm:w-34 ${FOKUS}`}
      >
        <Sampul tema={tema} lubang={tema.gelap} {...pasangan} />
      </Link>
      <div className="min-w-0">
        <h2 className="text-xl font-bold tracking-[-0.02em]">
          Tema {tema.nama}
        </h2>
        <p className="mt-1 max-w-[44ch] text-redup">
          Ubah isi, foto, dan urutannya, atau coba template lain dengan data
          yang sama.
        </p>
        <Link href={href} className={`mt-4 ${gayaTombol("utama")}`}>
          <PenLine aria-hidden="true" size={19} />
          Edit undangan
        </Link>
      </div>
    </section>
  );
}
