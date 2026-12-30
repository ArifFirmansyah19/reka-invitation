import BayarTambahan from "@/components/pengguna/BayarTambahan";

export const metadata = { title: "Naik paket, Reka" };

export default async function Halaman({ params }) {
  return <BayarTambahan untuk="naik" id={(await params).id} />;
}
