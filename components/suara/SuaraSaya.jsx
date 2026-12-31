import { ArrowLeft, Mic } from "lucide-react";
import Link from "next/link";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import {
  KabarDrive,
  Langkah,
  LangkahBayar,
  LangkahDrive,
} from "@/components/booth/Langkah";
import PasangSatuan from "@/components/booth/PasangSatuan";
import { aturTambahan, pesanTambahan } from "@/components/booth/aksi";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import DaftarSuara from "./DaftarSuara";

// Halaman pesan suara untuk pemilik undangan. admin menambah tombol pengelola.
export default function SuaraSaya({
  d,
  pesan,
  alamat,
  dasar,
  kabar,
  asal,
  admin = false,
}) {
  const s = d.suara;
  const tayang = d.keadaan === "aktif";
  return (
    <>
      <Link href={dasar} className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}>
        <ArrowLeft aria-hidden="true" size={18} />
        Kembali ke undangan
      </Link>
      <section className="mb-5 rounded-3xl bg-ceri-tua p-5 text-white lg:rounded-lg lg:p-8">
        <h1 className="text-[32px] leading-none font-extrabold tracking-[-0.045em] md:text-5xl">
          RekaVoice
        </h1>
        <p className="mt-2.5 max-w-[50ch] text-white/90">
          {d.siap
            ? `Sudah jalan untuk undangan ${d.pasangan}. ${d.jumlah ? `${d.jumlah} pesan suara sudah masuk ke Drive.` : "Suara tamu akan masuk ke Drive."}`
            : `Tamu merekam ucapan dari undangan ${d.pasangan}, paling lama satu menit. Rekamannya tersimpan di Google Drive kamu.`}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          {!s && (
            <p className="text-2xl font-extrabold tracking-[-0.03em]">
              {rupiah(d.harga)}
            </p>
          )}
          <a
            {...(admin
              ? { href: "/demo/ronce", target: "_blank" }
              : { href: `/pratinjau/${d.id}/suara` })}
            className="inline-flex min-h-11 items-center gap-2 rounded bg-white/15 px-4 font-bold transition-colors hover:bg-white hover:text-tinta outline-offset-3 focus-visible:outline-3 focus-visible:outline-white"
          >
            <Mic aria-hidden="true" size={20} />
            Coba dulu
          </a>
        </div>
      </section>

      <KabarDrive kabar={kabar} />

      {d.batal ? (
        <p>
          Pesanan undangan ini dibatalkan, jadi RekaVoice tidak bisa dipakai.
        </p>
      ) : !s && !admin ? (
        <PasangSatuan d={d} untuk="suara" asal={asal} />
      ) : !s ? (
        <div className="rounded-2xl bg-white p-5 lg:max-w-3xl lg:rounded lg:border lg:border-garis lg:p-6">
          <h2 className="text-xl font-bold tracking-[-0.02em]">
            Tambahkan ke undangan ini
          </h2>
          <p className="mt-1 mb-4 max-w-[56ch] text-redup">
            Sesudah ini sambungkan Google Drive, bayar {rupiah(d.harga)} sekali,
            lalu bagian Titip suara muncul sendiri di undanganmu.
          </p>
          <TombolAksi
            aksi={pesanTambahan}
            data={{ id: d.id, untuk: "suara" }}
            gaya="utama"
          >
            Pesan sekarang
          </TombolAksi>
        </div>
      ) : (
        <ol className="grid gap-3 lg:max-w-3xl lg:gap-4">
          <LangkahDrive nomor={1} untuk="suara" d={d} s={s} admin={admin} />
          <LangkahBayar
            nomor={2}
            untuk="suara"
            d={d}
            s={s}
            dasar={dasar}
            admin={admin}
          />
          <Langkah
            nomor={3}
            judul="Tampil di undangan"
            beres={d.siap}
            terkunci={!d.siap}
          >
            {d.siap ? (
              <>
                <p className="mb-3 text-redup">
                  Tamu menemukannya di bawah kolom ucapan.
                </p>
                <a
                  href={alamat}
                  target="_blank"
                  rel="noreferrer"
                  className={gayaTombol("garis")}
                >
                  Buka undangan
                </a>
              </>
            ) : (
              <p className="text-redup">
                {!s.aktif
                  ? "RekaVoice sedang dimatikan admin."
                  : s.tersambung && d.lunas && !tayang
                    ? "Menyala begitu undanganmu tayang."
                    : "Menyala setelah langkah di atas beres."}
              </p>
            )}
            {admin && (
              <div className="mt-4 border-t border-garis pt-4">
                <TombolAksi
                  aksi={aturTambahan}
                  data={{
                    id: d.id,
                    untuk: "suara",
                    tindakan: s.aktif ? "nonaktifkan" : "aktifkan",
                  }}
                >
                  {s.aktif ? "Matikan RekaVoice" : "Nyalakan lagi"}
                </TombolAksi>
              </div>
            )}
          </Langkah>
        </ol>
      )}

      {pesan.length > 0 && (
        <section className="mt-8 lg:max-w-3xl">
          <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
            Yang sudah masuk
          </h2>
          <DaftarSuara pesan={pesan} />
        </section>
      )}
    </>
  );
}
