import Beranda from "@/components/pengguna/Beranda";
import { ambilUndanganSaya } from "@/lib/pengguna";

export const metadata = { title: "Undangan saya, Reka" };

export default async function Halaman() {
  return <Beranda undangan={await ambilUndanganSaya()} />;
}
