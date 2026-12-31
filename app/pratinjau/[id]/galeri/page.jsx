import { notFound } from "next/navigation";
import GaleriTamu from "@/components/galeri/GaleriTamu";
import { wajibMasuk } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { ambilSatuSaya, ambilTambahan } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Coba GaleryManten, Reka" };

// Halaman yang dibuka tamu setelah scan, dengan nama dan foto pasangannya
export default async function Halaman({ params }) {
  const { id } = await params;
  await wajibMasuk(`/pratinjau/${encodeURIComponent(id)}/galeri`);
  const [u, d] = await Promise.all([
    ambilSatuSaya(id),
    ambilTambahan("galeri", id),
  ]);
  if (!u || !d) notFound();
  const foto = u.isi?.foto?.utama;
  return (
    <div className={fontTema}>
      <GaleriTamu
        demo
        wanita={d.wanita}
        pria={d.pria}
        tanggal={d.tanggal_acara}
        sampul={
          foto?.url
            ? { url: alamatBerkas("undangan", foto.url), y: foto.y }
            : { url: "/foto/kendari.webp", y: 30 }
        }
        kembali={`/user/undangan/${d.id}/galeri`}
        terpasang={Boolean(d.galeri)}
      />
    </div>
  );
}
