"use client";

import { CirclePlay, ExternalLink, QrCode } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import CaraKerja from "./CaraKerja";
import { KabarDrive, Langkah, LangkahBayar, LangkahDrive } from "./Langkah";
import MiniStrip from "./MiniStrip";
import SalinLink from "./SalinLink";
import { aturTambahan, pilihTemplate } from "./aksi";

function PilihBingkai({ d, bingkai, pasangan, onBeres }) {
  const [pilih, setPilih] = useState(d.booth?.bingkai_id ?? bingkai[0].id);
  const terpilih = bingkai.find((b) => b.id === pilih) ?? bingkai[0];
  return (
    <section>
      <h2 className="text-xl font-bold tracking-[-0.02em]">Pilih template</h2>
      <p className="mt-1 mb-4 text-redup">
        Bisa diganti kapan saja, juga setelah dibayar.
      </p>
      <div
        role="group"
        aria-label="Template RekaBooth"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      >
        {bingkai.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={b.id === terpilih.id}
            onClick={() => setPilih(b.id)}
            className={`cursor-pointer rounded-2xl p-1.5 text-left ${FOKUS} ${b.id === terpilih.id ? "bg-ceri text-white" : "bg-white lg:bg-kabut"}`}
          >
            <MiniStrip bingkai={b} pasangan={pasangan} />
            <span className="block px-1.5 pt-2 pb-1 font-bold">{b.nama}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <TombolAksi
          aksi={async (lama, isi) => {
            const hasil = await pilihTemplate(lama, isi);
            if (hasil.pesan) onBeres?.();
            return hasil;
          }}
          data={{ id: d.id, bingkai: terpilih.id }}
          gaya="utama"
        >
          {d.booth
            ? `Pakai ${terpilih.nama}`
            : d.termasuk
              ? `Pakai RekaBooth dengan template ${terpilih.nama}`
              : `Pesan dengan template ${terpilih.nama}`}
        </TombolAksi>
        {d.booth && (
          <button
            type="button"
            onClick={onBeres}
            className={gayaTombol("teks")}
          >
            Tidak jadi
          </button>
        )}
      </div>
    </section>
  );
}

// Halaman RekaBooth untuk pemilik undangan. admin menambah tombol pengelola.
export default function BoothSaya({
  d,
  bingkai,
  alamat,
  dasar,
  kabar,
  admin = false,
}) {
  const b = d.booth;
  const [cara, setCara] = useState(!b && !admin);
  const [ganti, setGanti] = useState(false);
  const pasangan = { wanita: d.wanita, pria: d.pria, tanggal: d.tanggal_acara };
  const desain = b && bingkai.find((x) => x.id === b.bingkai_id);
  const tayang = d.keadaan === "aktif";

  return (
    <>
      <Link href={dasar} className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}>
        Kembali ke undangan
      </Link>
      <section className="mb-5 rounded-3xl bg-[#8C1D3F] p-5 text-white lg:rounded-lg lg:p-8">
        <h1 className="text-[32px] leading-none font-extrabold tracking-[-0.045em] md:text-5xl">
          RekaBooth
        </h1>
        <p className="mt-2.5 max-w-[50ch] text-white/90">
          {d.siap
            ? `Sudah jalan untuk undangan ${d.pasangan}. ${d.foto ? `${d.foto} foto sudah masuk ke Drive.` : "Foto tamu akan masuk ke Drive."}`
            : `Photobooth di HP tiap tamu untuk undangan ${d.pasangan}. Fotonya terkumpul di Google Drive kamu.`}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          {!b && (
            <p className="text-2xl font-extrabold tracking-[-0.03em]">
              {d.termasuk ? "Sudah termasuk paketmu" : rupiah(d.harga)}
            </p>
          )}
          <button
            type="button"
            onClick={() => setCara(true)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-bold underline underline-offset-[5px] outline-offset-3 focus-visible:outline-3 focus-visible:outline-white"
          >
            <CirclePlay aria-hidden="true" size={20} />
            Lihat cara kerjanya
          </button>
        </div>
      </section>

      <KabarDrive kabar={kabar} />

      {d.batal ? (
        <p>
          Pesanan undangan ini dibatalkan, jadi RekaBooth tidak bisa dipakai.
        </p>
      ) : !b || ganti ? (
        <PilihBingkai
          d={d}
          bingkai={bingkai}
          pasangan={pasangan}
          onBeres={() => setGanti(false)}
        />
      ) : (
        <ol className="grid gap-3 lg:max-w-3xl lg:gap-4">
          <Langkah nomor={1} judul="Template" beres>
            <div className="flex items-center gap-4">
              {desain && (
                <div className="w-20 shrink-0">
                  <MiniStrip bingkai={desain} pasangan={pasangan} />
                </div>
              )}
              <div>
                <p className="font-semibold">
                  {desain?.nama ?? "Template lama, masih bisa dipakai"}
                </p>
                <button
                  type="button"
                  onClick={() => setGanti(true)}
                  className={gayaTombol("teks")}
                >
                  Ganti template
                </button>
              </div>
            </div>
          </Langkah>

          <LangkahDrive nomor={2} untuk="booth" d={d} s={b} admin={admin} />
          <LangkahBayar
            nomor={3}
            untuk="booth"
            d={d}
            s={b}
            dasar={dasar}
            admin={admin}
          />

          <Langkah
            nomor={4}
            judul="Link untuk tamu"
            beres={d.siap}
            terkunci={!d.siap}
          >
            {d.siap ? (
              <>
                <p className="mb-3 text-redup">
                  Tombolnya sudah muncul di undanganmu. Link ini bisa juga
                  dikirim langsung.
                </p>
                <p className="mb-3 rounded-xl bg-kabut px-3 py-2.5 text-sm break-all lg:rounded">
                  {alamat}
                </p>
                <div className="flex flex-wrap gap-3">
                  <SalinLink tautan={alamat} />
                  <a
                    href={alamat}
                    target="_blank"
                    rel="noreferrer"
                    className={`gap-2 ${gayaTombol("garis")}`}
                  >
                    <ExternalLink aria-hidden="true" size={18} />
                    Coba RekaBooth
                  </a>
                </div>
              </>
            ) : (
              <p className="text-redup">
                {!b.aktif
                  ? "RekaBooth ini sedang dimatikan admin."
                  : b.tersambung && d.lunas && !tayang
                    ? "Linknya menyala begitu undanganmu tayang."
                    : "Menyala setelah langkah di atas beres."}
              </p>
            )}
            {d.lunas && (
              <Link
                href={`/qr/${d.id}${admin ? "?dari=admin" : ""}`}
                className={`mt-3 gap-2 ${gayaTombol("garis")}`}
              >
                <QrCode aria-hidden="true" size={19} />
                Kode QR untuk dicetak
              </Link>
            )}
            {admin && (
              <div className="mt-4 border-t border-garis pt-4">
                <TombolAksi
                  aksi={aturTambahan}
                  data={{
                    id: d.id,
                    untuk: "booth",
                    tindakan: b.aktif ? "nonaktifkan" : "aktifkan",
                  }}
                >
                  {b.aktif ? "Matikan RekaBooth ini" : "Nyalakan lagi"}
                </TombolAksi>
              </div>
            )}
          </Langkah>
        </ol>
      )}
      {cara && (
        <CaraKerja
          bingkai={bingkai}
          tombolAkhir={b ? "Mengerti" : "Pilih template"}
          onTutup={() => setCara(false)}
        />
      )}
    </>
  );
}
