import { notFound, redirect } from "next/navigation";
import PosterQr from "@/components/booth/PosterQr";
import { wajibMasuk } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { ambilBooth } from "@/lib/pengguna";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = {
  title: "Kode QR RekaBooth",
  robots: { index: false },
};

// Hanya pemilik undangan dan admin
export default async function Halaman({ params, searchParams }) {
  const { id } = await params;
  const { peran } = await wajibMasuk(`/qr/${encodeURIComponent(id)}`);
  const { dari } = await searchParams;
  const kembali = `/${dari === "admin" && peran !== "pengguna" ? "admin" : "user"}/undangan/${encodeURIComponent(id)}/booth`;
  const [d, { bingkai }] = await Promise.all([ambilBooth(id), ambilKatalog()]);
  if (!d) notFound();
  if (!d.booth) redirect(kembali);
  return (
    <div className={fontTema}>
      <PosterQr
        desain={bingkai.find((b) => b.id === d.booth.bingkai_id) ?? bingkai[0]}
        wanita={d.wanita}
        pria={d.pria}
        tanggal={d.tanggal_acara}
        tautan={`${SITUS_TAMU}/b/${d.booth.kode}`}
        slug={d.slug}
        siap={d.siap}
        kembali={kembali}
      />
    </div>
  );
}
