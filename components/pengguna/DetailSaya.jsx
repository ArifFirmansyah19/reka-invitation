import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Status, waktuAcara } from "@/components/admin/Bagian";
import BagikanTautan from "@/components/admin/BagikanTautan";
import EditorUndangan from "@/components/admin/EditorUndangan";
import { TombolAksi } from "@/components/admin/Formulir";
import HasilTamu from "@/components/admin/HasilTamu";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { HargaCoret } from "@/components/HargaTema";
import { rupiah } from "@/lib/paket";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import {
  ajukanSaya,
  hapusUcapanSaya,
  hapusUndanganSaya,
  izinFeedSaya,
  simpanUndanganSaya,
} from "./aksi";
import { langkah, statusSaya } from "./langkah";

const JUDUL = "text-xl font-bold tracking-[-0.02em]";

export default function DetailSaya({ u, tema, lagu, situs, alamatFoto }) {
  const { pesanan } = u;
  const lunas = Boolean(pesanan.lunas_pada);
  const bukti = u.pembayaran[0]?.status;
  const dasar = `/user/undangan/${u.id}`;
  const pernahTayang = ["aktif", "habis"].includes(u.keadaan);
  const batal = pesanan.status === "batal";
  const { ket } = langkah({
    ...u,
    lunas_pada: pesanan.lunas_pada,
    status_pesanan: pesanan.status,
    cara: pesanan.cara,
    bayar: bukti,
  });
  return (
    <>
      <Link href="/user" className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}>
        <ArrowLeft aria-hidden="true" size={18} />
        Kembali ke undangan saya
      </Link>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] md:text-4xl">
          {u.pasangan}
        </h1>
        <Status id={statusSaya(u.keadaan, lunas)} />
      </div>
      <p className="mt-2 mb-5 text-redup">
        {uraiTanggal(u.tanggal_acara).panjang},{" "}
        {waktuAcara(u.sisa).toLowerCase()}
      </p>
      <div className="mb-8 flex flex-wrap gap-3">
        <Link
          href={
            u.keadaan === "aktif"
              ? `${situs}/u/${u.slug}`
              : `/pratinjau/${u.id}`
          }
          target="_blank"
          className={gayaTombol("garis")}
        >
          {u.keadaan === "aktif" ? "Buka undangan" : "Lihat pratinjau"}
        </Link>
        {!batal && (
          <Link
            href={`/pratinjau/${u.id}`}
            target="_blank"
            className={gayaTombol("garis")}
          >
            Coba tema lain
          </Link>
        )}
        <Link
          href={`/user/tamu?undangan=${u.id}`}
          className={gayaTombol("garis")}
        >
          Tamu dan ucapan
        </Link>
        <Link href={`${dasar}/booth`} className={gayaTombol("garis")}>
          RekaBooth
        </Link>
        <Link href={`${dasar}/suara`} className={gayaTombol("garis")}>
          Pesan suara
        </Link>
      </div>

      <div className="grid gap-x-14 gap-y-10 xl:grid-cols-[1.7fr_1fr]">
        <div className="max-xl:order-last">
          {!batal && (
            <EditorUndangan
              aksi={simpanUndanganSaya}
              pakaiDraf
              undangan={u}
              tema={tema}
              lagu={lagu}
              batasFoto={pesanan.batas_foto}
              alamatFoto={alamatFoto}
            />
          )}
          {!lunas && bukti !== "menunggu" && (
            <div className="mt-12 border-t border-garis pt-6">
              <TombolAksi
                aksi={hapusUndanganSaya}
                data={{ id: u.id }}
                gaya="teks"
                yakin={`Hapus undangan ${u.pasangan} beserta foto dan daftar tamunya? Tidak bisa dikembalikan.`}
              >
                Hapus undangan ini
              </TombolAksi>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-10">
          <section className="rounded border border-garis p-5 max-lg:rounded-2xl max-lg:border-0 max-lg:bg-white">
            <h2 className={JUDUL}>Penayangan</h2>
            <p className="mt-1 mb-4 text-redup">{ket}</p>
            <dl className="mb-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
              <dt className="text-redup">Kelas</dt>
              <dd className="font-semibold">
                {pesanan.paket_nama},{" "}
                <HargaCoret
                  normal={pesanan.harga_normal}
                  harga={pesanan.harga}
                />
                {pesanan.promo_nama && (
                  <span className="block font-normal text-redup">
                    Promo {pesanan.promo_nama}
                  </span>
                )}
              </dd>
              <dt className="text-redup">Pembayaran</dt>
              <dd>
                <Status
                  id={
                    lunas ? "lunas" : bukti === "menunggu" ? "dicek" : "belum"
                  }
                />
              </dd>
              {u.berakhir_pada && (
                <>
                  <dt className="text-redup">Tayang sampai</dt>
                  <dd className="font-semibold">
                    {uraiTanggal(hariJakarta(u.berakhir_pada)).pendek}
                  </dd>
                </>
              )}
            </dl>
            <div className="flex flex-wrap items-center gap-3">
              {u.keadaan === "draf" && !batal && (
                <TombolAksi
                  aksi={ajukanSaya}
                  data={{ id: u.id }}
                  gaya={lunas ? "utama" : "garis"}
                >
                  {lunas ? "Tayangkan undangan" : "Isinya sudah siap"}
                </TombolAksi>
              )}
              {!lunas && !batal && (
                <Link href={`${dasar}/bayar`} className={gayaTombol("utama")}>
                  {bukti === "menunggu"
                    ? "Lihat pembayaran"
                    : `Bayar ${rupiah(pesanan.harga)}`}
                </Link>
              )}
            </div>
          </section>
          {!batal && (
            <section>
              <h2 className={JUDUL}>Tampil di Instagram Reka</h2>
              <p className="mt-1 mb-4 text-redup">
                {u.boleh_feed === true
                  ? "Kamu mengizinkan. Terima kasih! Yang tampil hanya foto, nama panggilan, dan bulan acaranya."
                  : u.boleh_feed === false
                    ? "Kamu tidak mengizinkan. Fotomu tidak akan kami tampilkan."
                    : "Boleh satu fotomu kami tampilkan? Yang tampil hanya foto, nama panggilan, dan bulan acaranya."}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {u.boleh_feed !== true && (
                  <TombolAksi
                    aksi={izinFeedSaya}
                    data={{ id: u.id, boleh: "ya" }}
                  >
                    {u.boleh_feed === false ? "Jadi boleh" : "Boleh"}
                  </TombolAksi>
                )}
                {u.boleh_feed !== false && (
                  <TombolAksi
                    aksi={izinFeedSaya}
                    data={{ id: u.id, boleh: "tidak" }}
                    gaya="teks"
                  >
                    {u.boleh_feed ? "Jangan tampilkan lagi" : "Tidak"}
                  </TombolAksi>
                )}
              </div>
            </section>
          )}
          {u.keadaan === "aktif" && (
            <section>
              <h2 className={`mb-4 ${JUDUL}`}>Bagikan</h2>
              <BagikanTautan alamat={`${situs}/u/${u.slug}`} />
            </section>
          )}
          {pernahTayang && <HasilTamu u={u} aksiHapus={hapusUcapanSaya} />}
        </div>
      </div>
    </>
  );
}
