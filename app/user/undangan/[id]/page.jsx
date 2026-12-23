import { notFound } from "next/navigation";
import DetailSaya from "@/components/pengguna/DetailSaya";
import { ambilSatuSaya, dbSaya } from "@/lib/pengguna";
import { SITUS_TAMU, alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Atur undangan, Reka" };

export default async function Halaman({ params }) {
  const { id } = await params;
  const [u, tema, lagu] = await Promise.all([
    ambilSatuSaya(id),
    dbSaya(
      "tema?select=id,nama&aktif=is.true&dihapus_pada=is.null&order=urutan",
    ),
    dbSaya("lagu?select=*&aktif=is.true&order=urutan,judul"),
  ]);
  if (!u) notFound();
  // Tema atau lagu yang sudah dimatikan admin tetap bisa dipakai undangan ini
  const dengan = (daftar, x) =>
    !x || daftar.some((y) => y.id === x.id) ? daftar : [...daftar, x];
  return (
    <DetailSaya
      u={u}
      tema={dengan(tema.data ?? [], u.tema)}
      lagu={dengan(lagu.data ?? [], u.lagu)}
      situs={SITUS_TAMU}
      alamatFoto={alamatBerkas("undangan", "")}
    />
  );
}
