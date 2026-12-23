import DaftarBayar from "@/components/pengguna/DaftarBayar";
import { ambilUndanganSaya } from "@/lib/pengguna";

export const metadata = { title: "Pembayaran, Reka" };

export default async function Halaman() {
  return <DaftarBayar undangan={await ambilUndanganSaya()} />;
}
