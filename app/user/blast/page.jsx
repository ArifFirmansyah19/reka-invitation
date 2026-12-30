import { ArrowLeftRight, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Kepala, Kosong } from "@/components/admin/Bagian";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import WaBlast from "@/components/tamu/WaBlast";
import { ambilKatalog } from "@/lib/katalog";
import { ambilSatuSaya, ambilTamu, ambilUndanganSaya } from "@/lib/pengguna";
import { terakhirTamu } from "@/lib/pesanTamu";
import { SITUS_TAMU } from "@/lib/supabase";
import { uraiTanggal } from "@/lib/tanggal";

export const metadata = { title: "WA Blast, Reka" };

// Hanya undangan yang sedang tayang, sampai sehari sesudah acaranya
const bisa = (u) => u.keadaan === "aktif" && u.sisa >= -1;

function Pilih({ undangan }) {
  return (
    <>
      <Kepala judul="WA Blast">Pilih undangan yang mau dikirim ke tamu.</Kepala>
      <ul className="grid gap-3 lg:grid-cols-2">
        {undangan.map((u) => (
          <li key={u.id}>
            <Link
              href={`/user/blast?undangan=${u.id}`}
              className={`flex items-center gap-4 rounded-2xl bg-white p-5 transition-colors hover:bg-ceri-muda lg:rounded-lg lg:border lg:border-garis ${FOKUS}`}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-xl font-bold tracking-[-0.02em] wrap-anywhere">
                  {u.pasangan}
                </span>
                <span className="block text-redup">
                  {uraiTanggal(u.tanggal_acara).panjang}
                </span>
                <span className="mt-1 block font-semibold text-hijau-tua">
                  {u.tamu
                    ? `${u.terkirim} dari ${u.tamu} tamu terkirim`
                    : "Belum ada data tamu"}
                </span>
              </span>
              <ChevronRight
                aria-hidden="true"
                size={22}
                className="shrink-0 text-redup"
              />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default async function Halaman({ searchParams }) {
  const { undangan: minta } = await searchParams;
  const semua = await ambilUndanganSaya();
  const tayang = semua.filter(bisa);
  const dipilih =
    tayang.find((u) => u.id === minta) ??
    (tayang.length === 1 ? tayang[0] : null);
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
        />
      </>
    );
  }
  if (tayang.length) return <Pilih undangan={tayang} />;
  return (
    <>
      <Kepala judul="WA Blast" />
      <Kosong>
        {semua.some((u) => u.keadaan === "aktif")
          ? "Acaramu sudah lewat, jadi data tamunya sudah dihapus."
          : "Belum ada undangan yang tayang. Begitu tayang, kamu bisa mengirimnya ke semua tamu dari sini."}
      </Kosong>
      <Link
        href={semua.length ? "/user" : "/user/buat"}
        className={`mt-4 ${gayaTombol("utama")}`}
      >
        {semua.length ? "Lihat undangan saya" : "Buat undangan"}
      </Link>
    </>
  );
}
