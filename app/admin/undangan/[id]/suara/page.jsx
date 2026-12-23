import { notFound } from "next/navigation";
import SuaraSaya from "@/components/suara/SuaraSaya";
import { wajibAdmin } from "@/lib/akun";
import { ambilPesanSuara, ambilTambahan } from "@/lib/pengguna";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "Pesan suara, Admin Reka" };

export default async function Halaman({ params, searchParams }) {
  await wajibAdmin();
  const { drive } = await searchParams;
  const d = await ambilTambahan("suara", (await params).id);
  if (!d) notFound();
  return (
    <SuaraSaya
      d={d}
      pesan={d.suara ? await ambilPesanSuara(d.id) : []}
      alamat={`${SITUS_TAMU}/u/${d.slug}`}
      dasar={`/admin/undangan/${d.id}`}
      kabar={typeof drive === "string" ? drive : ""}
      admin
    />
  );
}
