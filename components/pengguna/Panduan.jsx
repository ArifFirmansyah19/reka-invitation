import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import Tahap from "./Tahap";
import { ajukanSaya } from "./aksi";
import { panduan } from "./langkah";

// Langkah dari undangan kosong sampai disebar. Tombol utamanya selalu satu,
// yaitu yang perlu ditekan sekarang.
export default function Panduan({ u }) {
  const p = panduan(u);
  if (!p) return null;
  return (
    <section
      aria-labelledby="judul-panduan"
      className="rounded-3xl bg-white p-5 lg:rounded-lg lg:border lg:border-garis lg:p-7"
    >
      <Tahap {...p.jejak} className="-mx-3 lg:mx-0 lg:max-w-2xl" />
      <h2
        id="judul-panduan"
        className="mt-6 text-2xl leading-tight font-bold tracking-[-0.03em] text-balance"
      >
        {p.judul}
      </h2>
      <p className="mt-1.5 max-w-[56ch] text-pretty text-redup">{p.ket}</p>
      {(p.aksi || p.href) && (
        <div className="mt-5 flex flex-wrap gap-3 max-sm:[&_a]:w-full max-sm:[&_button]:w-full max-sm:[&_form]:w-full">
          {p.aksi ? (
            <TombolAksi
              aksi={ajukanSaya}
              data={{ id: u.id }}
              gaya="utama"
              yakin="Sudah cek nama, tanggal, jam, dan alamatnya? Setelah tayang, isinya dikunci dan hanya admin yang bisa mengubahnya."
            >
              {p.tombol}
            </TombolAksi>
          ) : (
            <Link href={p.href} className={gayaTombol("utama")}>
              {p.keranjang && <ShoppingCart aria-hidden="true" size={20} />}
              {p.tombol}
            </Link>
          )}
          {p.kedua && (
            <Link href={p.kedua.href} className={gayaTombol("garis")}>
              {p.kedua.tombol}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
