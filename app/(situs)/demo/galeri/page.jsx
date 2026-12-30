import GaleriTamu from "@/components/galeri/GaleriTamu";
import { CONTOH } from "@/lib/contoh";
import { fontTema } from "@/lib/font";

export const metadata = {
  title: "Coba GaleryManten, Reka Invitation",
  robots: { index: false },
};

// Tujuan kode QR contoh di halaman depan
export default function Halaman() {
  return (
    <div className={fontTema}>
      <GaleriTamu
        demo
        wanita={CONTOH.wanita.panggilan}
        pria={CONTOH.pria.panggilan}
        tanggal={CONTOH.tanggal}
        sampul={{ url: "/foto/kendari.webp", y: 30 }}
      />
    </div>
  );
}
