import BoothTamu from "@/components/booth/BoothTamu";
import { CONTOH } from "@/lib/contoh";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";

export const metadata = {
  title: "Coba RekaBooth, Reka Invitation",
  robots: { index: false },
};

// Tujuan kode QR contoh, misalnya /demo/booth?template=pita
export default async function Halaman({ searchParams }) {
  const [{ template }, { bingkai }] = await Promise.all([
    searchParams,
    ambilKatalog(),
  ]);
  return (
    <div className={fontTema}>
      <BoothTamu
        demo
        semua={bingkai}
        awal={String(template)}
        wanita={CONTOH.wanita.panggilan}
        pria={CONTOH.pria.panggilan}
        tanggal={CONTOH.tanggal}
      />
    </div>
  );
}
