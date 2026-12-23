import Promo from "@/components/admin/Promo";
import { ambilPaket, ambilPromo, ambilTema } from "@/lib/admin";
import { wajibPemilik } from "@/lib/akun";
import { hariJakarta } from "@/lib/tanggal";

export const metadata = { title: "Promo, Admin Reka" };

const tampil = (x) => x.aktif && !x.dihapus_pada;

export default async function Halaman() {
  await wajibPemilik();
  const [promo, kelas, tema] = await Promise.all([
    ambilPromo(),
    ambilPaket(),
    ambilTema(),
  ]);
  return (
    <Promo
      promo={promo}
      kelas={kelas.filter(tampil)}
      tema={tema
        .filter(tampil)
        .map(({ id, nama, paket_id }) => ({ id, nama, paket_id }))}
      hari={hariJakarta()}
    />
  );
}
