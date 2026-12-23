import { notFound } from "next/navigation";
import BoothSaya from "@/components/booth/BoothSaya";
import { wajibAdmin } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { ambilBooth } from "@/lib/pengguna";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "RekaBooth, Reka" };

export default async function Halaman({ params, searchParams }) {
  await wajibAdmin();
  const { drive } = await searchParams;
  const [d, { bingkai }] = await Promise.all([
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
        dasar={`/admin/undangan/${d.id}`}
        kabar={typeof drive === "string" ? drive : ""}
        admin
      />
    </div>
  );
}
