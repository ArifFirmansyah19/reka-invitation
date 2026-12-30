import Pelanggan from "@/components/admin/Pelanggan";
import { ambilAkun, ambilPesanan, ambilTim } from "@/lib/admin";

export const metadata = { title: "Pelanggan, Admin Reka" };

export default async function Halaman() {
  const [akun, pesanan, tim] = await Promise.all([
    ambilAkun(),
    ambilPesanan(),
    ambilTim(),
  ]);
  // Akun admin bukan pelanggan
  const pelanggan = akun.filter((a) => !tim.some((t) => t.id === a.id));
  return <Pelanggan akun={pelanggan} pesanan={pesanan} tim={tim} />;
}
