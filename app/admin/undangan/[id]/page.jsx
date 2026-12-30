import { notFound } from "next/navigation";
import DetailUndangan from "@/components/admin/DetailUndangan";
import { ambilUndangan } from "@/lib/admin";
import { fontTema } from "@/lib/font";
import { ambilKatalog, desainPilihan } from "@/lib/katalog";
import { SITUS_TAMU, alamatBerkas } from "@/lib/supabase";
import { sisaHari } from "@/lib/tanggal";

export const metadata = { title: "Detail undangan, Admin Reka" };

export default async function Halaman({ params }) {
  const { id } = await params;
  const [u, katalog] = await Promise.all([ambilUndangan(id), ambilKatalog()]);
  if (!u) notFound();
  return (
    <div className={fontTema}>
      <DetailUndangan
        u={{ ...u, ringkas: { ...u.ringkas, sisa: sisaHari(u.tanggal_acara) } }}
        desain={desainPilihan(katalog.tema, u).find((t) => t.id === u.tema_id)}
        situs={SITUS_TAMU}
        alamatFoto={alamatBerkas("undangan", "")}
      />
    </div>
  );
}
