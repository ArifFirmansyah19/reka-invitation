import { Kepala } from "@/components/admin/Bagian";
import TestimoniPelanggan from "@/components/admin/TestimoniPelanggan";
import { ambilPengaturan, ambilTestimoni } from "@/lib/admin";
import { fontTema } from "@/lib/font";
import { namaInstagram } from "@/lib/sosial";

export const metadata = { title: "Testimoni pelanggan, Admin Reka" };

export default async function Halaman() {
  const [daftar, atur] = await Promise.all([
    ambilTestimoni(),
    ambilPengaturan(),
  ]);
  return (
    <div className={fontTema}>
      <Kepala judul="Testimoni pelanggan">
        Gambarnya dibuat otomatis dengan logo Reka, tinggal diunduh dan
        diposting.
      </Kepala>
      <TestimoniPelanggan
        daftar={daftar}
        instagram={namaInstagram(atur?.instagram)}
      />
    </div>
  );
}
