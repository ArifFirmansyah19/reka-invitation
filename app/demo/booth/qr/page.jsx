import PosterQr from "@/components/booth/PosterQr";
import { CONTOH } from "@/lib/contoh";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = {
  title: "Kode QR contoh RekaBooth",
  robots: { index: false },
};

// Poster QR contoh, bisa dicetak atau discan langsung dari layar
export default async function Halaman({ searchParams }) {
  const [{ template }, { bingkai }] = await Promise.all([
    searchParams,
    ambilKatalog(),
  ]);
  const desain = bingkai.find((b) => b.id === template) ?? bingkai[0];
  return (
    <div className={fontTema}>
      <PosterQr
        desain={desain}
        wanita={CONTOH.wanita.panggilan}
        pria={CONTOH.pria.panggilan}
        tanggal={CONTOH.tanggal}
        tautan={`${SITUS_TAMU}/demo/booth?template=${encodeURIComponent(desain.id)}`}
        slug="contoh"
        siap
        kembali="/#booth"
      />
    </div>
  );
}
