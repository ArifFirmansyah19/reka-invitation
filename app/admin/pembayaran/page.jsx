import Pembayaran from "@/components/admin/Pembayaran";
import { ambilPembayaran, ambilRekening } from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Pembayaran, Admin Reka" };

export default async function Halaman() {
  const { peran } = await wajibAdmin();
  const [pembayaran, rekening] = await Promise.all([
    ambilPembayaran(),
    ambilRekening(),
  ]);
  return (
    <Pembayaran
      pembayaran={pembayaran}
      rekening={rekening}
      pemilik={peran === "pemilik"}
      alamatFoto={alamatBerkas("undangan", "")}
    />
  );
}
