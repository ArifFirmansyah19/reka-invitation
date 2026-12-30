import DaftarBayar from "@/components/pengguna/DaftarBayar";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { ambilUndanganSaya } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Keranjang, Reka" };

export default async function Halaman() {
  const [undangan, { tema }] = await Promise.all([
    ambilUndanganSaya(),
    ambilKatalog(),
  ]);
  return (
    <div className={fontTema}>
      <DaftarBayar
        undangan={undangan}
        tema={tema}
        alamatFoto={alamatBerkas("undangan", "")}
      />
    </div>
  );
}
