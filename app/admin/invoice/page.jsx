import Invoice from "@/components/admin/Invoice";
import { tulisCaraBayar } from "@/components/admin/LembarInvoice";
import {
  ambilPaket,
  ambilPengaturan,
  ambilPesanan,
  ambilRekening,
} from "@/lib/admin";

export const metadata = { title: "Invoice, Admin Reka" };

export default async function Halaman({ searchParams }) {
  const { no } = await searchParams;
  const [pesanan, paket, atur, rekening] = await Promise.all([
    ambilPesanan(),
    ambilPaket(),
    ambilPengaturan(),
    ambilRekening(),
  ]);
  return (
    <Invoice
      pesanan={pesanan}
      no={no}
      paket={paket.filter((k) => k.aktif)}
      caraBayar={tulisCaraBayar(rekening, atur.cara_bayar)}
    />
  );
}
