import Beranda from "@/components/pengguna/Beranda";
import { waSiap } from "@/lib/akun";
import { ambilProfil, ambilUndanganSaya } from "@/lib/pengguna";

export const metadata = { title: "Undangan saya, Reka" };

export default async function Halaman() {
  const [undangan, { whatsapp, waSah, peran }] = await Promise.all([
    ambilUndanganSaya(),
    ambilProfil(),
  ]);
  const ajakWa =
    peran === "pengguna" && whatsapp && !waSah ? await waSiap() : false;
  return <Beranda undangan={undangan} ajakWa={ajakWa} />;
}
