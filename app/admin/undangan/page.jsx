import { Kepala, TombolBuat } from "@/components/admin/Bagian";
import DaftarUndangan from "@/components/admin/DaftarUndangan";
import { ambilDaftarUndangan, ambilTema } from "@/lib/admin";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "Undangan, Admin Reka" };

export default async function Halaman({ searchParams }) {
  const { status } = await searchParams;
  const [undangan, tema] = await Promise.all([
    ambilDaftarUndangan(),
    ambilTema(),
  ]);
  return (
    <>
      <Kepala
        judul="Undangan"
        aksiHp={false}
        aksi={<TombolBuat href="/admin/buat" />}
      />
      <DaftarUndangan
        key={String(status)}
        undangan={undangan}
        tema={tema}
        awal={status}
        situs={SITUS_TAMU}
      />
    </>
  );
}
