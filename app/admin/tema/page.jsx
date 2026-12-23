import Tema from "@/components/admin/Tema";
import { ambilLagu, ambilTema, dbAdmin } from "@/lib/admin";
import { fontTema } from "@/lib/font";
import { gabungTema } from "@/lib/katalog";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Tema, Admin Reka" };

export default async function Halaman() {
  const [tema, lagu, statistik] = await Promise.all([
    ambilTema(),
    ambilLagu(),
    dbAdmin("rpc/statistik_tema"),
  ]);
  return (
    <div className={fontTema}>
      <Tema
        tema={tema
          .map((t) => ({ ...t, tampil: gabungTema(t) }))
          .filter((t) => t.tampil)}
        lagu={lagu}
        statistik={statistik.data ?? []}
        alamatFoto={alamatBerkas("undangan", "")}
      />
    </div>
  );
}
