import { notFound } from "next/navigation";
import Bayar from "@/components/pengguna/Bayar";
import { ambilKatalog } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { rupiah } from "@/lib/paket";
import { ambilRekening, ambilSatuSaya, fotoBukti } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Bayar, Reka" };

export default async function Halaman({ params }) {
  const u = await ambilSatuSaya((await params).id);
  if (!u) notFound();
  const [rekening, foto, { admin }] = await Promise.all([
    ambilRekening(),
    fotoBukti(u.pembayaran.map((b) => b.bukti)),
    ambilKatalog(),
  ]);
  const pesan = `Halo, saya sudah bayar ${rupiah(u.pesanan.harga)} untuk undangan ${u.pasangan}, pesanan nomor ${u.pesanan.nomor}. Buktinya sudah saya kirim di website.`;
  return (
    <Bayar
      u={u}
      rekening={rekening}
      foto={foto}
      alamatFoto={alamatBerkas("undangan", "")}
      kontak={admin
        .filter((a) => a.whatsapp)
        .map((a) => ({
          nama: a.nama,
          href: tautanWhatsApp(a.whatsapp, pesan),
        }))}
    />
  );
}
