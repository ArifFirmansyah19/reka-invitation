import Link from "next/link";
import { Kepala } from "@/components/admin/Bagian";
import DaftarGaleri from "@/components/admin/DaftarGaleri";
import { gayaTombol } from "@/components/admin/gaya";
import { ambilDaftarGaleri, ambilPengaturan } from "@/lib/admin";
import { rupiah } from "@/lib/paket";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "GaleryManten, Admin Reka" };

export default async function Halaman() {
  const [galeri, atur] = await Promise.all([
    ambilDaftarGaleri(),
    ambilPengaturan(),
  ]);
  return (
    <>
      <Kepala
        judul="GaleryManten"
        aksiHp={false}
        aksi={
          <Link
            href="/demo/galeri"
            target="_blank"
            className={gayaTombol("garis")}
          >
            Lihat contoh
          </Link>
        }
      >
        Undangan yang memakai kode QR untuk mengumpulkan foto dari HP tamu.
        Harganya {rupiah(atur.harga_galeri)} per undangan.
      </Kepala>
      <DaftarGaleri galeri={galeri} situs={SITUS_TAMU} />
    </>
  );
}
