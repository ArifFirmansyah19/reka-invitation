import { notFound, redirect } from "next/navigation";
import { simpanStudio } from "@/components/pengguna/aksi";
import Studio from "@/components/studio/Studio";
import { fontTema } from "@/lib/font";
import { ambilKatalog, desainPilihan } from "@/lib/katalog";
import { ambilLaguStudio, ambilSatuSaya } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Edit undangan, Reka" };

export default async function Halaman({ params, searchParams }) {
  const { id } = await params;
  const { bagian, baru, lihat } = await searchParams;
  const [u, katalog, lagu] = await Promise.all([
    ambilSatuSaya(id),
    ambilKatalog(),
    ambilLaguStudio(),
  ]);
  if (!u) notFound();
  // Yang sudah tayang dikunci, yang dibuatkan admin mengisi formulirnya sendiri
  if (
    !["draf", "menunggu"].includes(u.status) ||
    u.pesanan.cara === "admin" ||
    u.pesanan.status === "batal"
  )
    redirect(`/user/undangan/${id}`);
  return (
    <div className={fontTema}>
      <Studio
        key={id}
        undangan={u}
        tema={desainPilihan(katalog.tema, u)}
        paket={katalog.paket}
        lagu={lagu(u.lagu_id)}
        awalTab={bagian}
        baruTersimpan={baru === "1"}
        awalLihat={lihat === "1"}
        alamatFoto={alamatBerkas("undangan", "")}
        simpan={simpanStudio}
      />
    </div>
  );
}
