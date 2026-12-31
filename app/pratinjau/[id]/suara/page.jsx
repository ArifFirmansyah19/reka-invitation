import { notFound } from "next/navigation";
import CobaSuara from "@/components/suara/CobaSuara";
import { wajibMasuk } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { ambilSatuSaya, ambilTambahan } from "@/lib/pengguna";
import { susunUndangan } from "@/lib/undangan";

export const metadata = { title: "Coba RekaVoice, Reka" };

// Bagian Titip suara persis seperti di undangannya nanti
export default async function Halaman({ params }) {
  const { id } = await params;
  await wajibMasuk(`/pratinjau/${encodeURIComponent(id)}/suara`);
  const [u, d] = await Promise.all([
    ambilSatuSaya(id),
    ambilTambahan("suara", id),
  ]);
  const undangan = u && d && susunUndangan({ ...u, ucapan: [] });
  if (!undangan) notFound();
  return (
    <div className={fontTema}>
      <CobaSuara
        tema={undangan.tema}
        data={undangan.data}
        kembali={`/user/undangan/${d.id}/suara`}
        terpasang={Boolean(d.suara)}
      />
    </div>
  );
}
