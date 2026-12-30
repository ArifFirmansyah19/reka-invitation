import Aturan from "@/components/Aturan";
import { PRIVASI } from "@/lib/aturan";
import { ambilKatalog, ambilKontak } from "@/lib/katalog";

export const metadata = {
  title: "Privasi, Reka Invitation",
  description:
    "Data yang disimpan Reka Invitation, kegunaannya, dan cara menghapusnya.",
};

export default async function HalamanPrivasi() {
  const [{ admin }, kontak] = await Promise.all([
    ambilKatalog(),
    ambilKontak(),
  ]);
  return (
    <Aturan
      judul="Privasi"
      ket="Data apa yang kami simpan, dipakai untuk apa, dan cara menghapusnya."
      bagian={PRIVASI}
      lain={["/ketentuan", "Baca ketentuan"]}
      admin={admin}
      kontak={kontak}
      pesan="Halo, saya mau tanya soal data saya di Reka."
    />
  );
}
