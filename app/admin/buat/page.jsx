import { Kepala } from "@/components/admin/Bagian";
import BuatPesanan from "@/components/admin/BuatPesanan";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";

export const metadata = { title: "Buat undangan, Admin Reka" };

export default async function Halaman() {
  const { tema } = await ambilKatalog();
  return (
    <div className={fontTema}>
      <Kepala judul="Buat undangan">
        Untuk pelanggan yang minta dibuatkan. Foto, jam acara, dan cerita diisi
        di langkah berikutnya.
      </Kepala>
      <BuatPesanan tema={tema.filter((t) => t.siap)} />
    </div>
  );
}
