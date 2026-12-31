import { notFound, redirect } from "next/navigation";
import { ambilKatalog } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import { rupiah } from "@/lib/paket";
import { ambilRekening, ambilTambahan, fotoBukti } from "@/lib/pengguna";
import { alamatBerkas } from "@/lib/supabase";
import { TAMBAHAN } from "@/lib/tambahan";
import Bayar from "./Bayar";

// Halaman bayar untuk tambahan yang dipesan setelah undangannya lunas
export default async function BayarTambahan({ untuk, id }) {
  const d = await ambilTambahan(untuk, id);
  if (!d) notFound();
  if (!d[untuk] || d.termasuk) redirect(`/user/undangan/${d.id}/${untuk}`);
  // Selama undangannya belum lunas, semuanya dibayar sekaligus di checkout
  if (untuk !== "naik" && !d.induk_lunas)
    redirect(`/user/undangan/${d.id}/bayar`);
  const u = {
    id: d.id,
    pasangan: d.pasangan,
    pembayaran: d.pembayaran,
    pesanan: {
      nomor: d.nomor,
      harga: d.harga,
      ket: d.naik
        ? `Selisih ke paket ${d.naik.kelas}. Setelah lunas, temanya berganti ke ${d.naik.tema_nama}.`
        : d.template
          ? `${d.template.nama?.join(", ")}. Setelah pembayaranmu diterima, templatenya masuk sendiri ke RekaBooth di undanganmu.`
          : "",
      lunas_pada: d[untuk].lunas_pada,
      status: d.batal ? "batal" : "",
    },
  };
  const [rekening, foto, { admin }] = await Promise.all([
    ambilRekening(),
    fotoBukti(u.pembayaran.map((b) => b.bukti)),
    ambilKatalog(),
  ]);
  const pesan = `Halo, saya sudah bayar ${rupiah(d.harga)} untuk ${TAMBAHAN[untuk].nama} undangan ${u.pasangan}, pesanan nomor ${d.nomor}. Buktinya sudah saya kirim di website.`;
  return (
    <Bayar
      u={u}
      untuk={untuk}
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
