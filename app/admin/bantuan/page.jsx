import KelolaBantuan from "@/components/admin/KelolaBantuan";
import { ambilBantuan } from "@/lib/admin";
import { wajibAdmin } from "@/lib/akun";
import { bantuanBawaan } from "@/lib/bantuan";
import { ambilKatalog } from "@/lib/katalog";
import { penyediaAktif } from "@/lib/supabase";

export const metadata = { title: "Bantuan, Admin Reka" };

export default async function Halaman() {
  await wajibAdmin();
  const [katalog, google, baris] = await Promise.all([
    ambilKatalog(),
    penyediaAktif("google"),
    ambilBantuan(),
  ]);
  return (
    <KelolaBantuan
      kelompok={bantuanBawaan({ ...katalog, google })}
      baris={baris}
    />
  );
}
