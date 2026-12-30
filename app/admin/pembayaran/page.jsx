import Pembayaran from "@/components/admin/Pembayaran";
import { ambilInvoiceKirim, ambilPembayaran, ambilRekening } from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";
import { SITUS_TAMU, alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Pembayaran, Admin Reka" };

export default async function Halaman() {
  const { peran } = await wajibAdmin();
  const [pembayaran, rekening, invoice] = await Promise.all([
    ambilPembayaran(),
    ambilRekening(),
    ambilInvoiceKirim(),
  ]);
  return (
    <Pembayaran
      pembayaran={pembayaran}
      rekening={rekening}
      invoice={invoice}
      situs={SITUS_TAMU}
      pemilik={peran === "pemilik"}
      alamatFoto={alamatBerkas("undangan", "")}
    />
  );
}
