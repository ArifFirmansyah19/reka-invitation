import BayarTambahan from "@/components/pengguna/BayarTambahan";

export const metadata = { title: "Bayar RekaBooth, Reka" };

export default async function Halaman({ params }) {
  return <BayarTambahan untuk="booth" id={(await params).id} />;
}
