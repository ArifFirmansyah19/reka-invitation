import BayarTambahan from "@/components/pengguna/BayarTambahan";

export const metadata = { title: "Tambah template, Reka" };

export default async function Halaman({ params }) {
  return <BayarTambahan untuk="template" id={(await params).id} />;
}
