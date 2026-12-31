import { notFound } from "next/navigation";
import CobaTema from "@/components/pengguna/CobaTema";
import Undangan from "@/components/undangan/Undangan";
import { ambilUndangan } from "@/lib/admin";
import { wajibMasuk } from "@/lib/akun";
import { fontTema } from "@/lib/font";
import { pelangganBolehEdit } from "@/lib/hakEdit";
import { ambilBarisTema, ambilKatalog, ambilKontak } from "@/lib/katalog";
import { ambilSatuSaya } from "@/lib/pengguna";
import { susunUndangan } from "@/lib/undangan";

const CONTOH_FOTO = "Fotonya masih contoh. Unggah foto sampul dulu.";

export const metadata = { title: "Hasil undangan, Reka" };

// Hanya untuk admin dan pemilik undangannya, termasuk undangan yang belum
// tayang. Tidak ikut dihitung sebagai kunjungan. Pemiliknya bisa mencoba tema
// lain dengan isi yang sama lewat ?tema=.
export default async function Pratinjau({ params, searchParams }) {
  const { id } = await params;
  const { peran } = await wajibMasuk(`/pratinjau/${id}`);
  const u = await (peran === "pengguna" ? ambilSatuSaya : ambilUndangan)(id);
  if (!u) notFound();
  // Yang disusun admin tidak diganti temanya oleh pelanggan
  const punya =
    peran === "pengguna" ? u : await ambilSatuSaya(id).catch(() => null);
  const milik = Boolean(
    punya && (peran !== "pengguna" || pelangganBolehEdit(punya)),
  );
  // polos: hanya undangannya, untuk dilihat di dalam bingkai sebelum tayang
  const { tema: pilihan, polos } = await searchParams;
  const lain =
    milik && typeof pilihan === "string" && pilihan !== u.tema_id
      ? await ambilBarisTema(pilihan)
      : null;
  const undangan = susunUndangan({
    ...u,
    ...(lain && { tema: lain }),
    ucapan: u.ucapan.filter((x) => x.pesan !== ""),
  });
  if (!undangan) notFound();
  return (
    <div className={fontTema}>
      {polos ? null : milik ? (
        <CobaTema
          id={id}
          daftar={(await ambilKatalog()).tema
            .filter((t) => t.siap)
            .map(({ id, nama, tarif }) => ({
              id,
              nama,
              tarif,
            }))}
          kini={u.tema_id}
          pesanan={{
            lunas_pada: u.pesanan.lunas_pada,
            harga_normal: u.pesanan.harga_normal,
            khusus: Boolean(u.pesanan.khusus ?? u.pesanan.harga_khusus),
          }}
          dicoba={lain?.id}
          terkunci={
            peran === "pengguna" && !["draf", "menunggu"].includes(u.status)
          }
          catatan={undangan.contohFoto ? CONTOH_FOTO : ""}
        />
      ) : (
        undangan.contohFoto && (
          <p className="bg-kuning-muda px-4 py-3 text-center text-kuning-tua">
            {CONTOH_FOTO}
          </p>
        )
      )}
      <Undangan
        key={undangan.tema.id}
        tema={undangan.tema}
        data={undangan.data}
        tamu="Tamu undangan"
        kontak={await ambilKontak()}
        pratinjau
        dalamBingkai={Boolean(polos)}
      />
    </div>
  );
}
