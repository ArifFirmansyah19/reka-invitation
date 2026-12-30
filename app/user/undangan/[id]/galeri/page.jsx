import { notFound } from "next/navigation";
import GaleriSaya from "@/components/galeri/GaleriSaya";
import { ambilTambahan } from "@/lib/pengguna";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "GaleryManten, Reka" };

export default async function Halaman({ params, searchParams }) {
  const { drive } = await searchParams;
  const d = await ambilTambahan("galeri", (await params).id);
  if (!d) notFound();
  return (
    <GaleriSaya
      d={d}
      situs={SITUS_TAMU}
      dasar={`/user/undangan/${d.id}`}
      kabar={typeof drive === "string" ? drive : ""}
    />
  );
}
