import { Kepala } from "@/components/admin/Bagian";
import BuatUndangan from "@/components/pengguna/BuatUndangan";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { ambilProfil } from "@/lib/pengguna";

export const metadata = { title: "Buat undangan, Reka" };

export default async function Halaman({ searchParams }) {
  const { tema: awalTema } = await searchParams;
  const [{ tema, paket }, { whatsapp }] = await Promise.all([
    ambilKatalog(),
    ambilProfil(),
  ]);
  return (
    <div className={fontTema}>
      <Kepala judul="Buat undangan" />
      <BuatUndangan
        tema={tema.filter((t) => t.siap)}
        paket={paket}
        awalTema={awalTema}
        whatsapp={whatsapp}
      />
    </div>
  );
}
