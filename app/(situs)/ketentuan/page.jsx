import Aturan from "@/components/Aturan";
import { KETENTUAN } from "@/lib/aturan";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";

export const metadata = {
  title: "Ketentuan, Reka Invitation",
  description:
    "Aturan pesan, bayar, batal, dan uang kembali di Reka Invitation.",
};

export default async function HalamanKetentuan() {
  const [{ admin }, kontak] = await Promise.all([
    ambilKatalog(),
    ambilKontak(),
  ]);
  return (
    <Aturan
      judul="Ketentuan"
      ket="Aturan main memesan undangan di Reka, ditulis sesingkat mungkin."
      bagian={KETENTUAN}
      lain={["/privasi", "Baca privasi"]}
      admin={admin}
      kontak={kontak}
      pesan="Halo, saya mau tanya soal ketentuan Reka."
    />
  );
}
