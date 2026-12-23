import { Kepala } from "@/components/admin/Bagian";
import BuatPesanan from "@/components/admin/BuatPesanan";
import { ambilPaket, ambilTema } from "@/lib/admin";
import { fontTema } from "@/lib/font";
import { gabungTema } from "@/lib/katalog";

export const metadata = { title: "Buat undangan, Admin Reka" };

const tampil = (x) => x.aktif && !x.dihapus_pada;

export default async function Halaman() {
  const [paket, tema] = await Promise.all([ambilPaket(), ambilTema()]);
  return (
    <div className={fontTema}>
      <Kepala judul="Buat undangan">
        Untuk pelanggan yang minta dibuatkan. Foto, jam acara, dan cerita diisi
        di langkah berikutnya.
      </Kepala>
      <BuatPesanan
        paket={paket.filter(tampil)}
        tema={tema
          .filter(tampil)
          .map((t) => gabungTema(t))
          .filter(Boolean)}
      />
    </div>
  );
}
