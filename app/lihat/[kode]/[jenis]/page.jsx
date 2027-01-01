import { notFound } from "next/navigation";
import BoothTamu from "@/components/booth/BoothTamu";
import GaleriTamu from "@/components/galeri/GaleriTamu";
import CobaSuara from "@/components/suara/CobaSuara";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { bukaPratinjau } from "@/lib/pratinjau";
import { alamatBerkas } from "@/lib/supabase";
import { susunUndangan } from "@/lib/undangan";

export const metadata = {
  title: "Coba dulu, Reka",
  robots: { index: false },
};

// Pemesan mencoba tambahannya dengan nama dan fotonya sendiri. Tidak ada foto
// atau suara yang dikirim.
export default async function Halaman({ params }) {
  const { kode, jenis } = await params;
  if (!["booth", "suara", "galeri"].includes(jenis)) notFound();
  const u = await bukaPratinjau(kode);
  if (u?.keadaan !== "pratinjau" || !u[jenis]) notFound();
  const kembali = `/lihat/${kode}`;
  if (jenis === "booth") {
    const { bingkai } = await ambilKatalog();
    const pilihan = bingkai.filter((b) => u.booth.pilihan.includes(b.id));
    return (
      <div className={fontTema}>
        <BoothTamu
          demo
          semua={pilihan.length ? pilihan : bingkai}
          tulisan={u.booth.tulisan}
          awal={u.booth.pilihan[0]}
          wanita={u.wanita}
          pria={u.pria}
          tanggal={u.tanggal_acara}
          kembali={kembali}
          terpasang
        />
      </div>
    );
  }
  if (jenis === "suara") {
    const undangan = susunUndangan({ ...u, ucapan: [] });
    if (!undangan) notFound();
    return (
      <div className={fontTema}>
        <CobaSuara
          tema={undangan.tema}
          data={undangan.data}
          kembali={kembali}
          terpasang
        />
      </div>
    );
  }
  const foto = u.isi?.foto?.utama;
  return (
    <div className={fontTema}>
      <GaleriTamu
        demo
        wanita={u.wanita}
        pria={u.pria}
        tanggal={u.tanggal_acara}
        sampul={
          foto?.url
            ? { url: alamatBerkas("undangan", foto.url), y: foto.y }
            : { url: "/foto/kendari.webp", y: 30 }
        }
        kembali={kembali}
        terpasang
      />
    </div>
  );
}
