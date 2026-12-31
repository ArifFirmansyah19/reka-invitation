import { notFound, redirect } from "next/navigation";
import PosterQr from "@/components/booth/PosterQr";
import { wajibMasuk } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { ambilTambahan } from "@/lib/pengguna";
import { DESAIN_GALERI } from "@/lib/poster";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = {
  title: "Kode QR GaleryManten",
  robots: { index: false },
};

// Hanya pemilik undangan dan admin
export default async function Halaman({ params, searchParams }) {
  const id = encodeURIComponent((await params).id);
  const { peran } = await wajibMasuk(`/qr/${id}/galeri`);
  const { dari } = await searchParams;
  const kembali = `/${dari === "admin" && peran !== "pengguna" ? "admin" : "user"}/undangan/${id}/galeri`;
  const d = await ambilTambahan("galeri", id);
  if (!d) notFound();
  if (!d.lunas) redirect(kembali);
  return (
    <div className={fontTema}>
      <PosterQr
        jenis="galeri"
        awal={d.ukuran}
        desain={DESAIN_GALERI}
        wanita={d.wanita}
        pria={d.pria}
        tanggal={d.tanggal_acara}
        tautan={`${SITUS_TAMU}/g/${d.galeri.kode}`}
        slug={d.slug}
        siap={d.siap && d.galeri.dibuka}
        kembali={kembali}
      />
    </div>
  );
}
