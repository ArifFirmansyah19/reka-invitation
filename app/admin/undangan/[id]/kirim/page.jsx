import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { Kepala } from "@/components/admin/Bagian";
import WaBlast from "@/components/tamu/WaBlast";
import { ambilUndangan } from "@/lib/admin";
import { ambilTamu } from "@/lib/pengguna";
import { terakhirTamu } from "@/lib/pesanTamu";
import { SITUS_TAMU } from "@/lib/supabase";

export const metadata = { title: "WA Blast, Admin Reka" };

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
      <Kepala judul="WA Blast">
        Undangan {u.wanita} &amp; {u.pria}
      </Kepala>
      <WaBlast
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
        hapus={terakhirTamu(u.tanggal_acara)}
      />
    </>
  );
}
