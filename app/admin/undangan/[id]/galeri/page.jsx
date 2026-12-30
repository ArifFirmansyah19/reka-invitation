import { notFound } from "next/navigation";
import GaleriSaya from "@/components/galeri/GaleriSaya";
import { wajibAdmin } from "@/lib/akun";
import { ambilTambahan } from "@/lib/pengguna";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "GaleryManten, Admin Reka" };

export default async function Halaman({ params, searchParams }) {
  await wajibAdmin();
  const { drive } = await searchParams;
  const d = await ambilTambahan("galeri", (await params).id);
  if (!d) notFound();
  return (
    <GaleriSaya
      d={d}
      situs={SITUS_TAMU}
      dasar={`/admin/undangan/${d.id}`}
      kabar={typeof drive === "string" ? drive : ""}
      admin
    />
  );
}
