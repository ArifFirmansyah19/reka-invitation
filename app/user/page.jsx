import Beranda from "@/components/pengguna/Beranda";
import { fontTema } from "@/lib/font";
import { ambilUndanganSaya } from "@/lib/pengguna";

export const metadata = { title: "Dashboard, Reka" };

export default async function Halaman() {
  return (
    <div className={fontTema}>
      <Beranda undangan={await ambilUndanganSaya()} />
    </div>
  );
}
