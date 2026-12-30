import { notFound } from "next/navigation";
import { simpanStudioAdmin } from "@/components/admin/aksi";
import Studio from "@/components/studio/Studio";
import { ambilUndangan } from "@/lib/admin";
import { fontTema } from "@/lib/font";
import { ambilKatalog, desainPilihan } from "@/lib/katalog";
import { ambilLaguStudio } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Edit undangan, Admin Reka" };

export default async function Halaman({ params, searchParams }) {
  const { id } = await params;
  const { bagian, baru } = await searchParams;
  const [u, katalog, lagu] = await Promise.all([
    ambilUndangan(id),
    ambilKatalog(),
    ambilLaguStudio(),
  ]);
  if (!u) notFound();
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
        alamatFoto={alamatBerkas("undangan", "")}
        simpan={simpanStudioAdmin}
      />
    </div>
  );
}
