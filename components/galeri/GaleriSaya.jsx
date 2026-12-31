import { ArrowLeft, ExternalLink, QrCode } from "lucide-react";
import Link from "next/link";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import KodeQr from "@/components/booth/KodeQr";
import {
  KabarDrive,
  Langkah,
  LangkahBayar,
  LangkahDrive,
} from "@/components/booth/Langkah";
import PasangSatuan from "@/components/booth/PasangSatuan";
import SalinLink from "@/components/booth/SalinLink";
import {
  aturTambahan,
  bukaGaleri,
  pesanTambahan,
} from "@/components/booth/aksi";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";

function QrTamu({ d, s, alamat, admin }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-5">
        <KodeQr
          tautan={alamat}
          label={`Kode QR GaleryManten ${d.pasangan}`}
          className="size-38 rounded-lg ring-1 ring-garis"
        />
        <p className="max-w-[30ch] min-w-40 flex-1 text-redup">
          Pasang di meja tamu atau dekat pelaminan. Tamu scan pakai kamera HP,
          pilih foto, lalu terkirim. Tanpa aplikasi dan tanpa akun.
        </p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap max-sm:[&_:is(a,button)]:px-2!">
        <Link
          href={`/qr/${d.id}/galeri${admin ? "?dari=admin" : ""}`}
          className={`gap-2 max-sm:col-span-2 ${gayaTombol("utama")}`}
        >
          <QrCode aria-hidden="true" size={19} />
          Cetak kode QR
        </Link>
        <SalinLink tautan={alamat} gaya="garis" />
        {d.siap && s.dibuka && (
          <a
            href={alamat}
            target="_blank"
            rel="noreferrer"
            className={`gap-2 ${gayaTombol("garis")}`}
          >
            <ExternalLink aria-hidden="true" size={18} />
            Coba kirim
          </a>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-garis pt-4">
        <p className="font-semibold">
          {!s.aktif
            ? "Sedang dimatikan admin."
            : !d.siap
              ? s.tersambung
                ? "Mulai menerima foto begitu undanganmu tayang."
                : "Sambungkan Google Drive dulu supaya fotonya bisa masuk."
              : s.dibuka
                ? "Sedang menerima foto."
                : "Kiriman foto ditutup."}
        </p>
        {d.siap && (
          <TombolAksi
            aksi={bukaGaleri}
            data={{ id: d.id, buka: s.dibuka ? "" : "ya" }}
            gaya="teks"
            yakin={
              s.dibuka &&
              "Tamu tidak bisa mengirim foto lagi sampai kamu buka lagi. Tutup sekarang?"
            }
          >
            {s.dibuka ? "Tutup kiriman" : "Buka lagi"}
          </TombolAksi>
        )}
      </div>
    </>
  );
}

// Halaman GaleryManten untuk pemilik undangan. admin menambah tombol pengelola.
export default function GaleriSaya({
  d,
  situs,
  dasar,
  kabar,
  asal,
  kode,
  admin = false,
}) {
  const s = d.galeri;
  return (
    <>
      <Link href={dasar} className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}>
        <ArrowLeft aria-hidden="true" size={18} />
        Kembali ke undangan
      </Link>
      <section className="mb-5 rounded-3xl bg-ceri-tua p-5 text-white lg:rounded-lg lg:p-8">
        <h1 className="text-[32px] leading-none font-extrabold tracking-[-0.045em] md:text-5xl">
          GaleryManten
        </h1>
        <p className="mt-2.5 max-w-[50ch] text-white/90">
          {d.jumlah
            ? `${d.jumlah} foto dari tamu sudah masuk ke Drive.`
            : d.siap
              ? `Sudah jalan untuk undangan ${d.pasangan}. Foto tamu akan masuk ke Drive.`
              : "Tamu scan kode QR di tempat acara, lalu mengirim foto dari HP mereka. Semuanya terkumpul di Google Drive kamu."}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          {!s && (
            <p className="text-2xl font-extrabold tracking-[-0.03em]">
              {rupiah(d.harga)}
            </p>
          )}
          <a
            {...(admin
              ? { href: "/demo/galeri", target: "_blank" }
              : { href: `/pratinjau/${d.id}/galeri` })}
            className="inline-flex min-h-11 items-center gap-2 rounded bg-white/15 px-4 font-bold transition-colors outline-offset-3 hover:bg-white hover:text-tinta focus-visible:outline-3 focus-visible:outline-white max-lg:rounded-xl"
          >
            <QrCode aria-hidden="true" size={20} />
            Coba dulu
          </a>
        </div>
      </section>

      <KabarDrive kabar={kabar} />

      {d.batal ? (
        <p>
          Pesanan undangan ini dibatalkan, jadi GaleryManten tidak bisa dipakai.
        </p>
      ) : !s && !admin ? (
        <PasangSatuan
          d={d}
          untuk="galeri"
          asal={asal}
          tautan={`${situs}/g/${kode}`}
        />
      ) : !s ? (
        <div className="rounded-2xl bg-white p-5 lg:max-w-3xl lg:rounded lg:border lg:border-garis lg:p-6">
          <h2 className="text-xl font-bold tracking-[-0.02em]">
            Tambahkan ke undangan ini
          </h2>
          <p className="mt-1 mb-4 max-w-[56ch] text-redup">
            Sesudah ini sambungkan Google Drive dan bayar {rupiah(d.harga)}{" "}
            sekali. Kode QR-nya langsung bisa dicetak.
          </p>
          <TombolAksi
            aksi={pesanTambahan}
            data={{ id: d.id, untuk: "galeri" }}
            gaya="utama"
          >
            Pesan sekarang
          </TombolAksi>
        </div>
      ) : (
        <ol className="grid gap-3 lg:max-w-3xl lg:gap-4">
          <LangkahDrive nomor={1} untuk="galeri" d={d} s={s} admin={admin} />
          <LangkahBayar
            nomor={2}
            untuk="galeri"
            d={d}
            s={s}
            dasar={dasar}
            admin={admin}
          />
          <Langkah
            nomor={3}
            judul="Kode QR untuk tamu"
            beres={d.siap}
            terkunci={!d.lunas}
          >
            {d.lunas ? (
              <QrTamu
                d={d}
                s={s}
                alamat={`${situs}/g/${s.kode}`}
                admin={admin}
              />
            ) : (
              <p className="text-redup">Muncul setelah pembayaran beres.</p>
            )}
            {admin && (
              <div className="mt-4 border-t border-garis pt-4">
                <TombolAksi
                  aksi={aturTambahan}
                  data={{
                    id: d.id,
                    untuk: "galeri",
                    tindakan: s.aktif ? "nonaktifkan" : "aktifkan",
                  }}
                >
                  {s.aktif ? "Matikan GaleryManten" : "Nyalakan lagi"}
                </TombolAksi>
              </div>
            )}
          </Langkah>
        </ol>
      )}
    </>
  );
}
