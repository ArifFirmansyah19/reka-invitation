import Rekening from "@/components/admin/Rekening";
import { ambilRekening } from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Rekening Reka, Admin Reka" };

export default async function Halaman() {
  const { peran } = await wajibAdmin();
  return (
    <Rekening
      rekening={await ambilRekening()}
      pemilik={peran === "pemilik"}
      alamatFoto={alamatBerkas("undangan", "")}
    />
  );
}
