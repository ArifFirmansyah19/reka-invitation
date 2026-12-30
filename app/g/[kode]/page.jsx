import GaleriTamu, { GaleriTutup } from "@/components/galeri/GaleriTamu";
import { fontTema } from "@/lib/font";
import { ALAMAT_DRIVE, alamatBerkas, db } from "@/lib/supabase";

export const metadata = {
  title: "Kirim foto untuk pengantin",
  robots: { index: false },
};

// Tujuan kode QR GaleryManten. Kodenya tidak berubah walau alamat undangannya
// diganti, jadi cetakan lama tetap bisa dipakai.
export default async function Halaman({ params }) {
  const { kode } = await params;
  const { data, kode: galat } = /^[a-z0-9]{12}$/.test(kode)
    ? await db("rpc/galeri_tamu", { metode: "POST", isi: { p_kode: kode } })
    : {};
  if (galat) throw new Error("GaleryManten belum bisa dibuka");
  if (!data?.siap) return <GaleriTutup ada={Boolean(data)} />;
  return (
    <div className={fontTema}>
      <GaleriTamu
        kode={kode}
        wanita={data.wanita}
        pria={data.pria}
        tanggal={data.tanggal_acara}
        sampul={
          data.foto?.url && {
            url: alamatBerkas("undangan", data.foto.url),
            y: data.foto.y,
          }
        }
        alamat={ALAMAT_DRIVE}
      />
    </div>
  );
}
