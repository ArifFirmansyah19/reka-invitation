import { notFound } from "next/navigation";
import BoothTamu from "@/components/booth/BoothTamu";
import { wajibMasuk } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { ambilBooth } from "@/lib/pengguna";

export const metadata = { title: "Coba RekaBooth, Reka" };

// Pemilik undangan mencoba semua template dengan nama dan tulisannya sendiri,
// sebelum dibayar. Fotonya tidak dikirim ke mana pun.
export default async function Halaman({ params, searchParams }) {
  const [{ id }, { template }] = await Promise.all([params, searchParams]);
  await wajibMasuk(`/pratinjau/${encodeURIComponent(id)}/booth`);
  const [d, { bingkai }] = await Promise.all([ambilBooth(id), ambilKatalog()]);
  if (!d) notFound();
  const { tulisan = {}, pilihan = [] } = d.booth ?? d.draf ?? {};
  return (
    <div className={fontTema}>
      <BoothTamu
        demo
        semua={bingkai}
        tulisan={tulisan}
        awal={typeof template === "string" ? template : pilihan[0]}
        wanita={d.wanita}
        pria={d.pria}
        tanggal={d.tanggal_acara}
        kembali={`/user/undangan/${d.id}/booth`}
        terpasang={Boolean(d.booth)}
      />
    </div>
  );
}
