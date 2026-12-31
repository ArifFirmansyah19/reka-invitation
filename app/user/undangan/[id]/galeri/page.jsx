import { notFound } from "next/navigation";
import GaleriSaya from "@/components/galeri/GaleriSaya";
import { ambilTambahan, siapkanQr } from "@/lib/pengguna";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "GaleryManten, Reka" };

export default async function Halaman({ params, searchParams }) {
  const { drive, asal } = await searchParams;
  const d = await ambilTambahan("galeri", (await params).id);
  if (!d) notFound();
  // Kodenya disiapkan dulu, supaya bisa dilihat sebelum ditambahkan
  const kode = d.galeri ? null : await siapkanQr(d.id);
  return (
    <GaleriSaya
      d={d}
      situs={SITUS_TAMU}
      dasar={`/user/undangan/${d.id}`}
      kabar={typeof drive === "string" ? drive : ""}
      asal={asal === "checkout" ? asal : undefined}
      kode={d.galeri?.kode ?? kode}
    />
  );
}
