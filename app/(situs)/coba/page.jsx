import Coba from "@/components/coba/Coba";
import PitaPromo from "@/components/PitaPromo";
import Footer from "@/components/landing/Footer";
import Kepala from "@/components/landing/Kepala";
import { fontTema } from "@/lib/font";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";

export const metadata = {
  title: "Coba isi undanganmu, Reka Invitation",
  description:
    "Isi nama, tanggal, dan fotomu, lalu lihat hasil undangannya sebelum memesan. Tidak perlu daftar.",
};

// /coba?tema=bunga&cara=lengkap&lihat=1. lihat: langsung buka hasilnya di HP
export default async function HalamanCoba({ searchParams }) {
  const [katalog, { tema: pilihan, cara, lihat }] = await Promise.all([
    ambilKatalog(),
    searchParams,
  ]);
  const siap = katalog.tema.filter((t) => t.siap);
  return (
    <div className={fontTema}>
      <PitaPromo {...katalog} />
      <Kepala />
      <Coba
        tema={siap}
        paket={katalog.paket}
        lagu={katalog.lagu}
        awalTema={(siap.find((t) => t.id === pilihan) ?? siap[0]).id}
        awalLihat={lihat === "1"}
        awalCara={["lengkap", "susun"].includes(cara) ? cara : "singkat"}
      />
      <Footer kontak={await ambilKontak()} />
      {/* Ruang untuk tombol yang menempel di bawah layar HP */}
      <div className="h-20 bg-ceri-gelap lg:hidden" />
    </div>
  );
}
