import { Check } from "lucide-react";
import Link from "next/link";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { ajukanSaya } from "./aksi";
import { panduan } from "./langkah";

// Empat langkah dari undangan kosong sampai disebar. Tombolnya selalu satu,
// yaitu yang perlu ditekan sekarang.
export default function Panduan({ u }) {
  const p = panduan(u);
  if (!p) return null;
  return (
    <section
      aria-labelledby="judul-panduan"
      className="rounded-3xl bg-white p-5 lg:rounded-lg lg:border lg:border-garis lg:p-7"
    >
      <ol className="grid grid-cols-4">
        {p.nama.map((nama, i) => {
          const selesai = p.selesai[i];
          const kini = i === p.kini;
          return (
            <li
              key={nama}
              aria-current={kini ? "step" : undefined}
              className="relative flex flex-col items-center gap-1.5 text-center"
            >
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-4.5 right-1/2 h-0.5 w-full -translate-y-1/2 ${p.selesai[i - 1] ? "bg-hijau" : "bg-garis"}`}
                />
              )}
              <span
                className={`relative z-10 grid size-9 place-items-center rounded-full font-bold ${selesai ? "bg-hijau text-white" : kini ? "bg-ceri text-white" : "border-[1.5px] border-tepi bg-white text-redup"}`}
              >
                {selesai ? (
                  <Check aria-hidden="true" size={19} strokeWidth={3} />
                ) : (
                  i + 1
                )}
              </span>
              <span
                className={`text-sm sm:text-base ${kini ? "font-bold" : selesai ? "font-semibold" : "text-redup"}`}
              >
                {nama}
                {selesai && <span className="sr-only">, sudah selesai</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <h2
        id="judul-panduan"
        className="mt-6 text-2xl leading-tight font-bold tracking-[-0.03em] text-balance"
      >
        {p.judul}
      </h2>
      <p className="mt-1.5 max-w-[56ch] text-pretty text-redup">{p.ket}</p>
      {(p.aksi || p.href) && (
        <div className="mt-5 max-sm:[&_a]:w-full max-sm:[&_button]:w-full max-sm:[&_form]:w-full">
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
              {p.tombol}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
