import { notFound } from "next/navigation";
import DetailUndangan from "@/components/admin/DetailUndangan";
import { ambilUndangan } from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";
import { adminBolehEdit } from "@/lib/hakEdit";
import { fontTema } from "@/lib/font";
import { ambilKatalog, desainPilihan } from "@/lib/katalog";
import { ambilBooth } from "@/lib/pengguna";
import { SITUS_TAMU, alamatBerkas } from "@/lib/supabase";
import { sisaHari } from "@/lib/tanggal";

export const metadata = { title: "Detail undangan, Admin Reka" };

export default async function Halaman({ params }) {
  const { id } = await params;
  const [u, katalog, akun, tambahan] = await Promise.all([
    ambilUndangan(id),
    ambilKatalog(),
    wajibAdmin(),
    ambilBooth(id),
  ]);
  if (!u) notFound();
  return (
    <div className={fontTema}>
      <DetailUndangan
        u={{ ...u, ringkas: { ...u.ringkas, sisa: sisaHari(u.tanggal_acara) } }}
        desain={desainPilihan(katalog.tema, u).find((t) => t.id === u.tema_id)}
        bolehEdit={adminBolehEdit(u, akun.id)}
        pemilik={akun.peran === "pemilik"}
        drive={tambahan?.drive}
        situs={SITUS_TAMU}
        alamatFoto={alamatBerkas("undangan", "")}
      />
    </div>
  );
}
