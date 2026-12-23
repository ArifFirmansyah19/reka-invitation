import Pelanggan from "@/components/admin/Pelanggan";
import { ambilAkun, ambilPesanan } from "@/lib/admin";

export const metadata = { title: "Pelanggan, Admin Reka" };

export default async function Halaman() {
  const [akun, pesanan] = await Promise.all([ambilAkun(), ambilPesanan()]);
  return <Pelanggan akun={akun} pesanan={pesanan} />;
}
