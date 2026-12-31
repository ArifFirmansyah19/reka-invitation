import Riwayat from "@/components/pengguna/Riwayat";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { ambilUndanganSaya } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Riwayat pemesanan, Reka" };

export default async function Halaman() {
  const [undangan, { tema }] = await Promise.all([
    ambilUndanganSaya({ dihapus: true }),
    ambilKatalog(),
  ]);
  return (
    <div className={fontTema}>
      <Riwayat
        undangan={undangan}
        tema={tema}
        alamatFoto={alamatBerkas("undangan", "")}
      />
    </div>
  );
}
