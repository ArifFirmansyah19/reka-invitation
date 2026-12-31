import Beranda from "@/components/pengguna/Beranda";
import { ambilUndanganSaya } from "@/lib/pengguna";

export const metadata = { title: "Dashboard, Reka" };

export default async function Halaman() {
  return <Beranda undangan={await ambilUndanganSaya()} />;
}
