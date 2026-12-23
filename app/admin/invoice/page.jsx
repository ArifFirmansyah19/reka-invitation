import Invoice from "@/components/admin/Invoice";
import { ambilPaket, ambilPengaturan, ambilPesanan } from "@/lib/admin";

export const metadata = { title: "Invoice, Admin Reka" };

export default async function Halaman({ searchParams }) {
  const { no } = await searchParams;
  const [pesanan, paket, atur] = await Promise.all([
    ambilPesanan(),
    ambilPaket(),
    ambilPengaturan(),
  ]);
  return <Invoice pesanan={pesanan} no={no} paket={paket} atur={atur} />;
}
