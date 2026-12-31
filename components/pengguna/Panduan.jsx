import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import RayakanSekali from "@/components/RayakanSekali";
import { gayaTombol } from "@/components/admin/gaya";
import LinkUndangan from "./LinkUndangan";
import Tahap from "./Tahap";
import TombolTayang from "./TombolTayang";
import { panduan } from "./langkah";

// Langkah dari undangan kosong sampai disebar. Tombol utamanya selalu satu,
// yaitu yang perlu ditekan sekarang.
// alamat: link undangan, hanya tampil kalau sudah aktif
export default function Panduan({ u, alamat }) {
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
      {u.keadaan === "aktif" && alamat && (
        <div className="mt-4 max-w-xl">
          <RayakanSekali kunci={`tayang-${u.id}`} />
          <LinkUndangan alamat={alamat} pasangan={u.pasangan} />
        </div>
      )}
      {(p.aksi || p.href) && (
        <div className="mt-5 flex flex-wrap gap-3 max-sm:*:w-full">
          {p.aksi ? (
            <TombolTayang id={u.id} tombol={p.tombol} cek={p.cek} />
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
