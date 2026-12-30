import { notFound, redirect } from "next/navigation";
import { simpanStudioAdmin } from "@/components/admin/aksi";
import Studio from "@/components/studio/Studio";
import { ambilUndangan } from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";
import { adminBolehEdit } from "@/lib/hakEdit";
import { fontTema } from "@/lib/font";
import { ambilKatalog, desainPilihan } from "@/lib/katalog";
import { ambilLaguStudio } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Edit undangan, Admin Reka" };

export default async function Halaman({ params, searchParams }) {
  const { id } = await params;
  const { bagian, baru, lihat } = await searchParams;
  const [u, katalog, lagu, akun] = await Promise.all([
    ambilUndangan(id),
    ambilKatalog(),
    ambilLaguStudio(),
    wajibAdmin(),
  ]);
  if (!u) notFound();
  if (!adminBolehEdit(u, akun.id)) redirect(`/admin/undangan/${id}`);
  return (
    <div className={fontTema}>
      <Studio
        key={id}
        admin
        undangan={u}
        tema={desainPilihan(katalog.tema, u)}
        paket={katalog.paket}
        lagu={lagu(u.lagu_id)}
        awalTab={bagian}
        baruTersimpan={baru === "1"}
        awalLihat={lihat === "1"}
        alamatFoto={alamatBerkas("undangan", "")}
        simpan={simpanStudioAdmin}
      />
    </div>
  );
}
