import CaraPesan from "@/components/situs/CaraPesan";
import Footer from "@/components/landing/Footer";
import Kepala from "@/components/landing/Kepala";
import { fontTema } from "@/lib/font";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";

export const metadata = {
  title: "Cara pesan undangan online, Reka Invitation",
  description:
    "Langkah memesan undangan di Reka: coba tema, daftar, isi data, checkout, bayar, lalu sebar ke tamu lewat WhatsApp.",
};

// Empat tema dengan suasana berbeda untuk contoh di peraganya
const beragam = (tema) => {
  const siap = tema.filter((t) => t.siap);
  const beda = siap.filter(
    (t, i) => siap.findIndex((x) => x.kategori === t.kategori) === i,
  );
  return [...beda, ...siap.filter((t) => !beda.includes(t))].slice(0, 4);
};

export default async function Halaman() {
  const [{ tema, bingkai, hargaBooth }, kontak] = await Promise.all([
    ambilKatalog(),
    ambilKontak(),
  ]);
  const contoh = beragam(tema);
  return (
    <div className={fontTema}>
      <Kepala />
      <CaraPesan
        tema={contoh}
        bingkai={bingkai.slice(0, 6)}
        harga={(contoh[1] ?? contoh[0]).tarif.harga}
        hargaBooth={hargaBooth}
      />
      <Footer kontak={kontak} />
    </div>
  );
}
