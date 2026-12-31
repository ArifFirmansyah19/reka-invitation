import { Kepala } from "@/components/admin/Bagian";
import MintaDibuatkan from "@/components/pengguna/MintaDibuatkan";
import { simpanStudio } from "@/components/pengguna/aksi";
import Studio from "@/components/studio/Studio";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { ambilLaguStudio } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Buat undangan, Reka" };

// ?cara=admin untuk yang minta dibuatkan, selain itu langsung ke Studio
export default async function Halaman({ searchParams }) {
  const { tema: awalTema, cara } = await searchParams;
  const [katalog, lagu] = await Promise.all([
    ambilKatalog(),
    ambilLaguStudio(),
  ]);
  const tema = katalog.tema.filter((t) => t.siap);
  const idTema = tema.find((t) => t.id === awalTema)?.id;
  if (cara === "admin")
    return (
      <>
        <Kepala judul="Dibuatkan admin" />
        <MintaDibuatkan idTema={idTema} />
      </>
    );
  return (
    <div className={fontTema}>
      <Studio
        tema={tema}
        paket={katalog.paket}
        lagu={lagu()}
        awalTema={idTema}
        alamatFoto={alamatBerkas("undangan", "")}
        simpan={simpanStudio}
      />
    </div>
  );
}
