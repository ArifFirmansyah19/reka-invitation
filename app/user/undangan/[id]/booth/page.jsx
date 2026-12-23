import { notFound } from "next/navigation";
import BoothSaya from "@/components/booth/BoothSaya";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { ambilBooth } from "@/lib/pengguna";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "RekaBooth, Reka" };

export default async function Halaman({ params, searchParams }) {
  const { drive } = await searchParams;
  const [d, { bingkai, admin }] = await Promise.all([
    ambilBooth((await params).id),
    ambilKatalog(),
  ]);
  if (!d) notFound();
  return (
    <div className={fontTema}>
      <BoothSaya
        d={d}
        bingkai={bingkai}
        alamat={`${SITUS_TAMU}/booth/${d.slug}`}
        dasar={`/user/undangan/${d.id}`}
        kontak={tautanWhatsApp(
          admin.find((a) => a.whatsapp)?.whatsapp,
          `Halo, saya mau tambah template RekaBooth untuk undangan ${d.pasangan}, pesanan nomor ${d.nomor}.`,
        )}
        kabar={typeof drive === "string" ? drive : ""}
      />
    </div>
  );
}
