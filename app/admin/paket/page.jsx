import Paket from "@/components/admin/Paket";
import { ambilPaket, ambilTema } from "@/lib/admin";
import { wajibPemilik } from "@/lib/akun";

export const metadata = { title: "Kelas dan harga, Admin Reka" };

export default async function Halaman() {
  await wajibPemilik();
  const [paket, tema] = await Promise.all([ambilPaket(), ambilTema()]);
  const jumlah = {};
  for (const t of tema.filter((t) => !t.dihapus_pada))
    jumlah[t.paket_id] = (jumlah[t.paket_id] ?? 0) + 1;
  return <Paket paket={paket} jumlah={jumlah} />;
}
