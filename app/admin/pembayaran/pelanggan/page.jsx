import Pembayaran from "@/components/admin/Pembayaran";
import { ambilInvoiceKirim, ambilPembayaran, ambilRekening } from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "Pembayaran pelanggan, Admin Reka" };

export default async function Halaman() {
  await wajibAdmin();
  const [pembayaran, rekening, invoice] = await Promise.all([
    ambilPembayaran(),
    ambilRekening(),
    ambilInvoiceKirim(),
  ]);
  return (
    <Pembayaran
      pembayaran={pembayaran}
      invoice={invoice}
      situs={SITUS_TAMU}
      adaRekening={rekening.some((r) => r.aktif)}
    />
  );
}
