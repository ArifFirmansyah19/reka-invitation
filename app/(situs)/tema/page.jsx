import Link from "next/link";
import PitaPromo from "@/components/PitaPromo";
import Footer from "@/components/landing/Footer";
import Kepala from "@/components/landing/Kepala";
import DaftarTema from "@/components/landing/DaftarTema";
import { FOKUS, JUDUL, WADAH, pilihan } from "@/components/landing/gaya";
import { CONTOH } from "@/lib/contoh";
import { fontTema } from "@/lib/font";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";
import { BERBUNGA, kelompokTema } from "@/lib/kelompok";

export const metadata = {
  title: "Semua tema, Reka Invitation",
  description: "Semua tema undangan digital Reka, dikelompokkan per suasana.",
};

const PASANGAN = {
  wanita: CONTOH.wanita.panggilan,
  pria: CONTOH.pria.panggilan,
  tanggal: CONTOH.tanggal,
};

export default async function SemuaTema({ searchParams }) {
  const katalog = await ambilKatalog();
  const { kelas: dipilih, isi } = await searchParams;
  const berbunga = isi === "bunga";
  const kelas = katalog.paket.find((k) => k.id === dipilih);
  const aktif = berbunga ? null : (kelas?.id ?? "");
  const kelompok = berbunga
    ? [
        {
          id: "bunga",
          nama: "Ada bunganya",
          isi: BERBUNGA.map((id) =>
            katalog.tema.find((t) => t.id === id),
          ).filter(Boolean),
        },
      ]
    : kelompokTema(
        katalog.tema.filter((t) => !kelas || t.tarif.kelas.id === kelas.id),
      );
  return (
    <div className={fontTema}>
      <PitaPromo {...katalog} />
      <Kepala />
      <main className={`${WADAH} pt-8 pb-24 lg:pt-12`}>
        <h1 className={JUDUL}>
          {berbunga
            ? "Suka yang mana bunganya?"
            : kelas
              ? `Paket ${kelas.nama}, mana yang kamu suka?`
              : "Mana yang paling kamu banget?"}
        </h1>
        <nav
          aria-label="Paket tema"
          className="mt-8 flex gap-2.5 max-sm:-mx-5 max-sm:overflow-x-auto max-sm:px-5 max-sm:[scrollbar-width:none] sm:flex-wrap"
        >
          {[{ id: "", nama: "Semua paket" }, ...katalog.paket].map((k) => (
            <Link
              key={k.id}
              href={k.id ? `/tema?kelas=${k.id}` : "/tema"}
              aria-current={aktif === k.id ? "page" : undefined}
              className={`shrink-0 ${pilihan(aktif === k.id)} ${FOKUS}`}
            >
              {k.nama}
            </Link>
          ))}
        </nav>
        <DaftarTema
          key={berbunga ? "bunga" : (kelas?.id ?? "")}
          kelompok={kelompok}
          pasangan={PASANGAN}
        />
      </main>
      <Footer kontak={await ambilKontak()} />
    </div>
  );
}
