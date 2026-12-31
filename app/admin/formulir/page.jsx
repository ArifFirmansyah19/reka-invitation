import FormulirMasuk from "@/components/admin/FormulirMasuk";
import { ambilFormulir } from "@/lib/admin";
import { ambilKatalog } from "@/lib/katalog";
import { SITUS_TAMU, alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Formulir, Admin Reka" };

export default async function Halaman() {
  const [formulir, { tema }] = await Promise.all([
    ambilFormulir(),
    ambilKatalog(),
  ]);
  return (
    <FormulirMasuk
      formulir={formulir}
      tema={tema.map(({ id, nama }) => ({ id, nama }))}
      situs={SITUS_TAMU}
      alamatFoto={alamatBerkas("undangan", "")}
    />
  );
}
