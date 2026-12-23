import { Kepala } from "@/components/admin/Bagian";
import BuatUndangan from "@/components/pengguna/BuatUndangan";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";

export const metadata = { title: "Buat undangan, Reka" };

export default async function Halaman({ searchParams }) {
  const { tema: awalTema, paket: awalPaket } = await searchParams;
  const { tema, paket } = await ambilKatalog();
  return (
    <div className={fontTema}>
      <Kepala judul="Buat undangan" />
      <BuatUndangan
        tema={tema}
        paket={paket}
        awalTema={awalTema}
        awalPaket={awalPaket}
      />
    </div>
  );
}
