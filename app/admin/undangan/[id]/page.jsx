import { notFound } from "next/navigation";
import DetailUndangan from "@/components/admin/DetailUndangan";
import { ambilLagu, ambilTema, ambilUndangan } from "@/lib/admin";
import { ambilKatalog, desainPilihan } from "@/lib/katalog";
import { SITUS_TAMU, alamatBerkas } from "@/lib/supabase";
import { sisaHari } from "@/lib/tanggal";

export const metadata = { title: "Detail undangan, Admin Reka" };

export default async function Halaman({ params }) {
  const { id } = await params;
  const [u, tema, lagu, katalog] = await Promise.all([
    ambilUndangan(id),
    ambilTema(),
    ambilLagu(),
    ambilKatalog(),
  ]);
  if (!u) notFound();
  return (
    <DetailUndangan
      u={{ ...u, ringkas: { ...u.ringkas, sisa: sisaHari(u.tanggal_acara) } }}
      tema={tema.filter(
        (t) => (t.aktif && t.siap && !t.dihapus_pada) || t.id === u.tema_id,
      )}
      lagu={lagu.filter((l) => l.aktif || l.id === u.lagu_id)}
      desain={desainPilihan(katalog.tema, u)}
      situs={SITUS_TAMU}
      alamatFoto={alamatBerkas("undangan", "")}
    />
  );
}
