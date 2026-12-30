import { simpanStudioAdmin } from "@/components/admin/aksi";
import Studio from "@/components/studio/Studio";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { ambilLaguStudio } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Buat undangan, Admin Reka" };

export default async function Halaman() {
  const [{ tema, paket }, lagu] = await Promise.all([
    ambilKatalog(),
    ambilLaguStudio(),
  ]);
  return (
    <div className={fontTema}>
      <Studio
        admin
        tema={tema.filter((t) => t.siap)}
        paket={paket}
        lagu={lagu()}
        alamatFoto={alamatBerkas("undangan", "")}
        simpan={simpanStudioAdmin}
      />
    </div>
  );
}
