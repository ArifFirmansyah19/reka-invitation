import { notFound } from "next/navigation";
import DetailSaya from "@/components/pengguna/DetailSaya";
import { fontTema } from "@/lib/font";
import { ambilKatalog, desainPilihan } from "@/lib/katalog";
import { tautanWhatsApp } from "@/lib/kontak";
import {
  ambilCheckout,
  ambilLaguStudio,
  ambilSatuSaya,
  dbSaya,
} from "@/lib/pengguna";
import { pesanData } from "@/lib/pesanAdmin";
import { SITUS_TAMU, alamatBerkas } from "@/lib/supabase";

export const metadata = { title: "Detail undangan, Reka" };

export default async function Halaman({ params, searchParams }) {
  const [{ id }, { tambah }] = await Promise.all([params, searchParams]);
  const [u, tema, lagu, katalog] = await Promise.all([
    ambilSatuSaya(id),
    dbSaya(
      "tema?select=id,nama,paket(nama)&aktif=is.true&siap=is.true&dihapus_pada=is.null&order=urutan",
    ),
    ambilLaguStudio(),
    ambilKatalog(),
  ]);
  if (!u) notFound();
  const tambahan = await ambilCheckout(id);
  const { admin } = katalog;
  const revisi = `Halo, saya mau revisi undangan ${u.pasangan}, pesanan nomor ${u.pesanan.nomor}. Yang perlu diubah: `;
  const kontak = (pesan) =>
    admin
      .filter((a) => a.whatsapp)
      .map((a) => ({ nama: a.nama, href: tautanWhatsApp(a.whatsapp, pesan) }));
  // Tema yang sudah dimatikan admin tetap bisa dipakai undangan ini
  const dengan = (daftar, x) =>
    !x || daftar.some((y) => y.id === x.id) ? daftar : [...daftar, x];
  return (
    <div className={fontTema}>
      <DetailSaya
        u={u}
        tambahan={tambahan}
        baru={typeof tambah === "string" ? tambah : ""}
        bingkai={katalog.bingkai}
        kontak={kontak(revisi)}
        kirimData={kontak(
          u.pesanan.lunas_pada
            ? revisi
            : pesanData({ u, tema: u.tema.nama, situs: SITUS_TAMU }),
        )}
        tema={dengan(tema.data ?? [], u.tema).map((t) => ({
          id: t.id,
          nama: t.paket ? `${t.nama} (${t.paket.nama})` : t.nama,
        }))}
        desain={desainPilihan(katalog.tema, u).find((t) => t.id === u.tema_id)}
        lagu={lagu(u.lagu_id)}
        situs={SITUS_TAMU}
        alamatFoto={alamatBerkas("undangan", "")}
      />
    </div>
  );
}
