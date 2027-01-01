import { ArrowLeftRight, Megaphone } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Ajakan, Kepala } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import PilihUndangan from "@/components/pengguna/PilihUndangan";
import WaBlast from "@/components/tamu/WaBlast";
import { ambilKatalog } from "@/lib/katalog";
import { ambilSatuSaya, ambilTamu, ambilUndanganSaya } from "@/lib/pengguna";
import { terakhirTamu } from "@/lib/pesanTamu";
import { SITUS_TAMU } from "@/lib/supabase";
import { uraiTanggal } from "@/lib/tanggal";

export const metadata = { title: "WA Blast, Reka" };

// Hanya undangan yang sedang tayang, sampai sehari sesudah acaranya
const bisa = (u) => u.keadaan === "aktif" && u.sisa >= -1;

export default async function Halaman({ searchParams }) {
  // kontak: "masuk" setelah kontak dibagikan dari HP, "ulangi" kalau gagal
  const { undangan: minta, kontak } = await searchParams;
  const semua = await ambilUndanganSaya();
  const tayang = semua.filter(bisa);
  const dipilih = tayang.find((u) => u.id === minta);
  if (kontak && !dipilih && tayang.length === 1)
    redirect(`/user/blast?undangan=${tayang[0].id}&kontak=${kontak}`);
  if (dipilih) {
    const [u, tamu, { hargaBlast }] = await Promise.all([
      ambilSatuSaya(dipilih.id),
      ambilTamu(dipilih.id),
      ambilKatalog(),
    ]);
    return (
      <>
        <Kepala
          judul="WA Blast"
          aksiHp={false}
          aksi={
            tayang.length > 1 && (
              <Link
                href="/user/blast"
                className={`gap-2 ${gayaTombol("garis")}`}
              >
                <ArrowLeftRight aria-hidden="true" size={18} />
                Ganti undangan
              </Link>
            )
          }
        >
          {u.pasangan}, {uraiTanggal(u.tanggal_acara).pendek}
        </Kepala>
        {tayang.length > 1 && (
          <Link
            href="/user/blast"
            className={`mb-4 gap-2 lg:hidden! ${gayaTombol("teks")}`}
          >
            <ArrowLeftRight aria-hidden="true" size={18} />
            Ganti undangan
          </Link>
        )}
        <WaBlast
          key={u.id}
          undangan={{
            id: u.id,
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
          hargaLangsung={hargaBlast}
          kontakGagal={kontak === "ulangi"}
        />
      </>
    );
  }
  if (tayang.length)
    return (
      <>
        <Kepala judul="WA Blast">
          {kontak === "masuk"
            ? "Kontakmu sudah diterima. Pilih dulu undangannya."
            : "Pilih undangan yang mau dikirim ke tamu."}
        </Kepala>
        <PilihUndangan
          undangan={tayang}
          tujuan={(u) => `/user/blast?undangan=${u.id}`}
          ket={(u) =>
            u.tamu
              ? `${u.terkirim} dari ${u.tamu} tamu terkirim`
              : "Belum ada data tamu"
          }
        />
      </>
    );
  const lewat = semua.some((u) => u.keadaan === "aktif");
  return (
    <>
      <Kepala judul="WA Blast" />
      <Ajakan
        Ikon={Megaphone}
        judul={lewat ? "Acaramu sudah lewat" : "Belum ada undangan aktif"}
        href={semua.length ? "/user/draf" : "/user/buat"}
        tombol={semua.length ? "Lihat draf undangan" : "Buat undangan"}
        buat={!semua.length}
      >
        {lewat
          ? "Data tamunya sudah dihapus."
          : "Begitu tayang, kamu bisa mengirimnya ke semua tamu dari sini."}
      </Ajakan>
    </>
  );
}
