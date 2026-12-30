import BayarTambahan from "@/components/pengguna/BayarTambahan";

export const metadata = { title: "Bayar GaleryManten, Reka" };

export default async function Halaman({ params }) {
  return <BayarTambahan untuk="galeri" id={(await params).id} />;
}
