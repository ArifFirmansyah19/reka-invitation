import BayarTambahan from "@/components/pengguna/BayarTambahan";

export const metadata = { title: "Bayar pesan suara, Reka" };

export default async function Halaman({ params }) {
  return <BayarTambahan untuk="suara" id={(await params).id} />;
}
