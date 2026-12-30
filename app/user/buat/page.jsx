import { Kepala } from "@/components/admin/Bagian";
import BuatUndangan from "@/components/pengguna/BuatUndangan";
import { simpanStudio } from "@/components/pengguna/aksi";
import Studio from "@/components/studio/Studio";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { ambilLaguStudio, ambilProfil } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Buat undangan, Reka" };

// ?cara=admin untuk yang minta dibuatkan, selain itu langsung ke Studio
export default async function Halaman({ searchParams }) {
  const { tema: awalTema, cara } = await searchParams;
  const [katalog, { whatsapp }, lagu] = await Promise.all([
    ambilKatalog(),
    ambilProfil(),
    ambilLaguStudio(),
  ]);
  const tema = katalog.tema.filter((t) => t.siap);
  const { paket } = katalog;
  return (
    <div className={fontTema}>
      {cara === "admin" ? (
        <>
          <Kepala judul="Dibuatkan admin" />
          <BuatUndangan
            tema={tema}
            paket={paket}
            awalTema={awalTema}
            whatsapp={whatsapp}
          />
        </>
      ) : (
        <Studio
          tema={tema}
          paket={paket}
          lagu={lagu()}
          awalTema={tema.find((t) => t.id === awalTema)?.id}
          alamatFoto={alamatBerkas("undangan", "")}
          simpan={simpanStudio}
        />
      )}
    </div>
  );
}
