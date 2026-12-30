import { Eye, PencilLine, Sparkles } from "lucide-react";
import Link from "next/link";
import HargaTema from "@/components/HargaTema";
import Sampul from "./Sampul";
import { FOKUS } from "./gaya";

const TOMBOL =
  "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded max-lg:rounded-xl border-[1.5px] px-3.5 py-2 font-bold whitespace-nowrap transition-colors duration-300";

// Satu tema di daftar. Saat didekati kursor, sampulnya terangkat dan tombol
// cobanya berubah warna. Di HP tombolnya langsung terlihat.
// berdraf: sampulnya sudah memakai isian pengunjung, jadi tombolnya langsung
// membuka hasilnya. dalamAkun: di menu Lihat tema, tombolnya mulai mengisi.
export default function KartuTema({
  tema,
  pasangan,
  ket = tema.asal,
  berdraf = false,
  dalamAkun = false,
}) {
  return (
    <li className="group flex flex-col items-start">
      <Link
        href={dalamAkun ? `/demo/${tema.id}` : `/tema/${tema.id}`}
        className={`block w-full ${FOKUS}`}
      >
        <div className="overflow-hidden transition-[translate,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-2 group-hover:shadow-[0_18px_34px_-10px_rgb(31_27_29/0.45)] motion-reduce:transition-none">
          <div className="transition-[scale] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.035] motion-reduce:transition-none">
            <Sampul tema={tema} {...pasangan} />
          </div>
        </div>
        <h3 className="mt-3 text-xl font-bold tracking-[-0.02em] transition-colors duration-300 group-hover:text-ceri">
          {tema.nama}
        </h3>
        {ket && <p className="text-redup">{ket}</p>}
        <HargaTema
          tarif={tema.tarif}
          segera={!tema.siap}
          // Di HP harganya selalu di bawah label kelas, supaya semua kartu sama
          className="mt-1.5 max-sm:[&_p]:flex-col max-sm:[&_p]:items-start"
        />
      </Link>
      {/* mt-auto: tombolnya selalu sejajar dengan kartu di sebelahnya */}
      <div className="mt-auto flex w-full flex-wrap gap-2 pt-3">
        <Link
          href={`/demo/${tema.id}`}
          aria-label={`${tema.siap ? "Lihat demo" : "Lihat sampul"} ${tema.nama}`}
          className={`${TOMBOL} border-tinta hover:bg-tinta hover:text-white ${FOKUS}`}
        >
          <Eye aria-hidden="true" size={18} />
          {tema.siap ? "Lihat demo" : "Lihat sampul"}
        </Link>
        {tema.siap && (
          <Link
            href={
              dalamAkun
                ? `/user/buat?tema=${tema.id}`
                : `/coba?tema=${tema.id}${berdraf ? "&lihat=1" : ""}`
            }
            aria-label={`${dalamAkun ? "Pakai" : berdraf ? "Lihat hasil undanganmu dengan" : "Coba isi sendiri"} tema ${tema.nama}`}
            className={`${TOMBOL} border-tinta bg-tinta text-white group-hover:border-ceri group-hover:bg-ceri ${FOKUS}`}
          >
            {berdraf ? (
              <Sparkles aria-hidden="true" size={18} />
            ) : (
              <PencilLine aria-hidden="true" size={18} />
            )}
            {dalamAkun ? "Pakai tema" : berdraf ? "Lihat hasil" : "Coba isi"}
          </Link>
        )}
      </div>
    </li>
  );
}
