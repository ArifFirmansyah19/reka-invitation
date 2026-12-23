import { Kepala } from "@/components/admin/Bagian";
import BuatPesanan from "@/components/admin/BuatPesanan";
import { ambilPaket, ambilTema } from "@/lib/admin";

export const metadata = { title: "Buat undangan, Admin Reka" };

const tampil = (x) => x.aktif && !x.dihapus_pada;

export default async function Halaman() {
  const [paket, tema] = await Promise.all([ambilPaket(), ambilTema()]);
  return (
    <>
      <Kepala judul="Buat undangan">
        Untuk pelanggan yang minta dibuatkan. Foto, jam acara, dan cerita diisi
        di langkah berikutnya.
      </Kepala>
      <BuatPesanan paket={paket.filter(tampil)} tema={tema.filter(tampil)} />
    </>
  );
}
