import DaftarInvoice from "@/components/pengguna/DaftarInvoice";
import { ambilInvoiceSaya } from "@/lib/pengguna";

export const metadata = { title: "Invoice, Reka" };

export default async function Halaman() {
  return <DaftarInvoice daftar={await ambilInvoiceSaya()} />;
}
