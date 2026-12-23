import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { Kepala } from "@/components/admin/Bagian";
import KirimWhatsApp from "@/components/tamu/KirimWhatsApp";
import { ambilUndangan } from "@/lib/admin";
import { ambilTamu } from "@/lib/pengguna";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "Kirim WhatsApp, Reka" };

export default async function Halaman({ params }) {
  const { id } = await params;
  const u = await ambilUndangan(id);
  if (!u) notFound();
  const tamu = await ambilTamu(id);
  return (
    <>
      <Link
        href={`/admin/undangan/${id}`}
        className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}
      >
        <ArrowLeft aria-hidden="true" size={18} />
        Kembali ke undangan
      </Link>
      <Kepala judul="Kirim lewat WhatsApp">
        Undangan {u.wanita} &amp; {u.pria}
      </Kepala>
      <KirimWhatsApp
        undangan={{
          id,
          wanita: u.wanita,
          pria: u.pria,
          tanggal_acara: u.tanggal_acara,
          pesan_wa: u.pesan_wa,
          keadaan: u.keadaan,
        }}
        tamu={tamu}
        alamat={`${SITUS_TAMU}/u/${u.slug}`}
        batas={u.pesanan.batas_tamu}
      />
    </>
  );
}
