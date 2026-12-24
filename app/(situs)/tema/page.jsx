import Link from "next/link";
import PitaPromo from "@/components/PitaPromo";
import Footer from "@/components/landing/Footer";
import Kepala from "@/components/landing/Kepala";
import KartuTema from "@/components/landing/KartuTema";
import { FOKUS, JUDUL, WADAH, pilihan } from "@/components/landing/gaya";
import { CONTOH } from "@/lib/contoh";
import { fontTema } from "@/lib/font";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";
import { kelompokTema } from "@/lib/kelompok";

export const metadata = {
  title: "Semua tema, Reka Invitation",
  description: "Semua tema undangan digital Reka, dikelompokkan per suasana.",
};

const PASANGAN = {
  wanita: CONTOH.wanita.panggilan,
  pria: CONTOH.pria.panggilan,
  tanggal: CONTOH.tanggal,
};

// Kelompok yang isinya sedikit berbagi baris, jadi tidak ada ruang kosong
const LEBAR = {
  1: "",
  2: "col-span-2",
  3: "col-span-2 sm:col-span-3",
};
const DALAM = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
};

export default async function SemuaTema({ searchParams }) {
  const katalog = await ambilKatalog();
  const dipilih = (await searchParams).kelas;
  const kelas = katalog.paket.find((k) => k.id === dipilih);
  const kelompok = kelompokTema(
    katalog.tema.filter((t) => !kelas || t.tarif.kelas.id === kelas.id),
  );
  return (
    <div className={fontTema}>
      <PitaPromo {...katalog} />
      <Kepala />
      <main className={`${WADAH} pt-8 pb-24 lg:pt-12`}>
        <h1 className={JUDUL}>
          {kelas
            ? `Kelas ${kelas.nama}, mana yang kamu suka?`
            : "Mana yang paling kamu banget?"}
        </h1>
        <nav
          aria-label="Kelas tema"
          className="mt-8 flex gap-2.5 max-sm:-mx-5 max-sm:overflow-x-auto max-sm:px-5 max-sm:[scrollbar-width:none] sm:flex-wrap"
        >
          {[{ id: "", nama: "Semua kelas" }, ...katalog.paket].map((k) => (
            <Link
              key={k.id}
              href={k.id ? `/tema?kelas=${k.id}` : "/tema"}
              aria-current={(kelas?.id ?? "") === k.id ? "page" : undefined}
              className={`shrink-0 ${pilihan((kelas?.id ?? "") === k.id)} ${FOKUS}`}
            >
              {k.nama}
            </Link>
          ))}
        </nav>
        {kelompok.length > 1 && (
          <nav
            aria-label="Kelompok tema"
            className="mt-3 flex gap-2.5 max-sm:-mx-5 max-sm:overflow-x-auto max-sm:px-5 max-sm:[scrollbar-width:none] sm:flex-wrap"
          >
            {kelompok.map(({ nama, id, isi }) => (
              <a
                key={id}
                href={`#${id}`}
                className={`shrink-0 ${pilihan(false)} ${FOKUS}`}
              >
                {nama} ({isi.length})
              </a>
            ))}
          </nav>
        )}
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-14 sm:grid-cols-3 md:grid-cols-4 lg:gap-x-7">
          {kelompok.map(({ nama, id, isi }) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`judul-${id}`}
              className={`scroll-mt-6 ${LEBAR[isi.length] ?? "col-span-full"}`}
            >
              <h2
                id={`judul-${id}`}
                className="mb-4 text-2xl leading-tight font-bold tracking-[-0.03em]"
              >
                {nama}
              </h2>
              <ul
                className={`grid gap-x-4 gap-y-8 lg:gap-x-7 ${DALAM[isi.length] ?? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"}`}
              >
                {isi.map((tema) => (
                  <KartuTema key={tema.id} tema={tema} pasangan={PASANGAN} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <Footer kontak={await ambilKontak()} />
    </div>
  );
}
