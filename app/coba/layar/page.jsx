import Layar from "@/components/coba/Layar";
import { fontTema } from "@/lib/font";
import { ambilKontak } from "@/lib/katalog";

export const metadata = { title: "Hasil coba", robots: { index: false } };

export default async function HalamanLayar() {
  return (
    <div className={fontTema}>
      <Layar kontak={await ambilKontak()} />
    </div>
  );
}
