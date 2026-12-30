import CaraPesan from "@/components/situs/CaraPesan";
import Footer from "@/components/landing/Footer";
import Kepala from "@/components/landing/Kepala";
import { bahanCaraPesan } from "@/lib/caraPesan";
import { fontTema } from "@/lib/font";
import { ambilKontak } from "@/lib/katalog";

export const metadata = {
  title: "Cara pesan undangan online, Reka Invitation",
  description:
    "Langkah memesan undangan di Reka: coba tema, daftar, isi data, checkout, bayar, lalu sebar ke tamu lewat WhatsApp.",
};

export default async function Halaman() {
  const [bahan, kontak] = await Promise.all([bahanCaraPesan(), ambilKontak()]);
  return (
    <div className={fontTema}>
      <Kepala />
      <main>
        <CaraPesan {...bahan} />
      </main>
      <Footer kontak={kontak} />
    </div>
  );
}
