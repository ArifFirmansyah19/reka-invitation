import { notFound } from "next/navigation";
import Bayar from "@/components/pengguna/Bayar";
import Checkout from "@/components/pengguna/Checkout";
import { fontTema } from "@/lib/font";
import { ambilKatalog } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { rupiah } from "@/lib/paket";
import {
  ambilCheckout,
  ambilRekening,
  ambilSatuSaya,
  fotoBukti,
} from "@/lib/pengguna";
import { SITUS_TAMU, alamatBerkas } from "@/lib/supabase";
import { tambahanInvoice, totalTagihan } from "@/lib/tagihan";

export const metadata = { title: "Checkout, Reka" };

// Tahap 1 isi pesanan, tahap 2 bayar (?langkah=bayar), tahap 3 selesai
export default async function Halaman({ params, searchParams }) {
  const [{ id }, { langkah }] = await Promise.all([params, searchParams]);
  // Harganya disegarkan dulu di sini, baru tagihannya dibaca
  const u = await ambilSatuSaya(id);
  if (!u) notFound();
  const [d, { tema, bingkai, admin }] = await Promise.all([
    ambilCheckout(id),
    ambilKatalog(),
  ]);
  const { pesanan } = u;
  const bukti = u.pembayaran[0];
  const terbuka =
    !pesanan.lunas_pada &&
    pesanan.status !== "batal" &&
    bukti?.status !== "menunggu";
  const alamatFoto = alamatBerkas("undangan", "");
  const membayar =
    langkah === "bayar" ||
    (bukti?.status === "ditolak" && langkah !== "pesanan");
  if (terbuka && !membayar)
    return (
      <div className={fontTema}>
        <Checkout
          u={u}
          d={d}
          tema={tema.find((t) => t.id === u.tema_id)}
          bingkai={bingkai}
          alamatFoto={alamatFoto}
        />
      </div>
    );

  // Yang lunas dihitung dari yang benar-benar sudah dibayar
  const tagihan = pesanan.lunas_pada
    ? Object.fromEntries([
        ["undangan", pesanan.harga],
        ...tambahanInvoice({ ...pesanan, undangan: d }).map((t) => [
          t.id,
          t.harga,
        ]),
      ])
    : d.dicek && totalTagihan(d.dicek)
      ? d.dicek
      : d.tagihan;
  const [rekening, foto] = await Promise.all([
    ambilRekening(),
    fotoBukti(u.pembayaran.map((b) => b.bukti)),
  ]);
  const pesan = `Halo, saya sudah bayar ${rupiah(totalTagihan(tagihan))} untuk undangan ${u.pasangan}, pesanan nomor ${pesanan.nomor}. Buktinya sudah saya kirim di website.`;
  return (
    <Bayar
      u={u}
      tagihan={tagihan}
      invoice={{
        ke: d.invoice_ke,
        whatsapp: d.whatsapp,
        email: d.email,
        alamat: `${SITUS_TAMU}/invoice/${pesanan.nomor}`,
      }}
      rekening={rekening}
      foto={foto}
      alamatFoto={alamatFoto}
      kontak={admin
        .filter((a) => a.whatsapp)
        .map((a) => ({
          nama: a.nama,
          href: tautanWhatsApp(a.whatsapp, pesan),
        }))}
    />
  );
}
