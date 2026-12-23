import DaftarSaya from "@/components/pengguna/DaftarSaya";
import { gabungTema } from "@/lib/katalog";
import { ambilUndanganSaya } from "@/lib/pengguna";
import { latarFoto } from "@/lib/undangan";

export const metadata = { title: "Undangan saya, Reka" };

export default async function Halaman() {
  const undangan = await ambilUndanganSaya();
  return (
    <DaftarSaya
      undangan={undangan.map(({ tema, foto, ...u }) => ({
        ...u,
        latar: latarFoto(foto) ?? gabungTema(tema)?.foto ?? "#F1EFF0",
      }))}
    />
  );
}
