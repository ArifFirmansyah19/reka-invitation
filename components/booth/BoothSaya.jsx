"use client";

import { CirclePlay, ExternalLink, PencilLine, QrCode } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Jendela, TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import { pasangTulisan } from "@/lib/susunan";
import CaraKerja from "./CaraKerja";
import { KabarDrive, Langkah, LangkahBayar, LangkahDrive } from "./Langkah";
import MiniStrip from "./MiniStrip";
import PilihKelompok from "./PilihKelompok";
import SalinLink from "./SalinLink";
import UbahTulisan from "./UbahTulisan";
import { aturTambahan, pilihTemplate, simpanTulisan } from "./aksi";

const TEMPLATE_MAKS = 10;

function PilihBingkai({ d, bingkai, pasangan, onBeres }) {
  // Urutannya mengikuti urutan dipilih, dan begitu juga yang dilihat tamu
  const [pilih, setPilih] = useState(() => {
    const lama = (d.booth?.pilihan ?? []).filter((id) =>
      bingkai.some((b) => b.id === id),
    );
    return lama.length ? lama : [bingkai[0].id];
  });
  const [kelompok, setKelompok] = useState("");
  const penuh = pilih.length >= TEMPLATE_MAKS;
  const tekan = (id) =>
    setPilih((lama) =>
      lama.includes(id)
        ? lama.length > 1
          ? lama.filter((x) => x !== id)
          : lama
        : lama.length < TEMPLATE_MAKS
          ? [...lama, id]
          : lama,
    );
  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold tracking-[-0.02em]">
          Pilih sampai {TEMPLATE_MAKS} template
        </h2>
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
      <p className="mt-1 mb-4 max-w-[60ch] text-redup">
        Tamu bebas memilih salah satunya sebelum jepret. Nomor 1 tampil lebih
        dulu. Bisa diganti kapan saja, juga setelah dibayar.
      </p>
      <PilihKelompok
        semua={bingkai}
        dipilih={kelompok}
        denganSemua
        onPilih={setKelompok}
        className="mb-4 max-lg:-mx-4 max-lg:px-4"
      />
      <div
        role="group"
        aria-label="Template RekaBooth"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      >
        {bingkai
          .filter((b) => !kelompok || b.kelompok === kelompok)
          .map((b) => {
            const nomor = pilih.indexOf(b.id) + 1;
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={nomor > 0}
                disabled={!nomor && penuh}
                onClick={() => tekan(b.id)}
                className={`relative cursor-pointer rounded-2xl p-1.5 text-left disabled:opacity-45 ${FOKUS} ${nomor ? "bg-ceri text-white" : "bg-white lg:bg-kabut"}`}
              >
                <MiniStrip bingkai={b} pasangan={pasangan} />
                {nomor > 0 && (
                  <span className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-ceri font-bold ring-2 ring-white">
                    {nomor}
                  </span>
                )}
                <span className="block px-1.5 pt-2 pb-1 font-bold">
                  {b.nama}
                </span>
              </button>
            );
          })}
      </div>
      <div className="sticky bottom-0 -mx-4 mt-6 flex items-center justify-between gap-x-5 bg-[#F1EFF0]/95 px-4 py-3 max-lg:bottom-[calc(4.6rem+env(safe-area-inset-bottom))] lg:mx-0 lg:justify-start lg:bg-white/95 lg:px-0">
        <p role="status" className="font-semibold">
          {pilih.length} dari {TEMPLATE_MAKS} dipilih
        </p>
        <TombolAksi
          aksi={async (lama, isi) => {
            const hasil = await pilihTemplate(lama, isi);
            if (hasil.pesan) onBeres?.();
            return hasil;
          }}
          data={{ id: d.id, pilihan: pilih.join(",") }}
          gaya="utama"
        >
          {d.booth
            ? "Simpan pilihan"
            : d.termasuk
              ? "Pakai RekaBooth"
              : "Pesan RekaBooth"}
        </TombolAksi>
      </div>
    </section>
  );
}

function JendelaTulisan({ d, semua, pasangan, onTutup }) {
  const [nilai, setNilai] = useState(d.booth.tulisan ?? {});
  return (
    <Jendela judul="Nama dan tulisan" onTutup={onTutup}>
      <p className="mb-5 max-w-[60ch] text-redup">
        Nama berlaku untuk semua template. Tulisan lainnya bisa kamu atur
        sendiri di tiap template.
      </p>
      <UbahTulisan
        semua={semua}
        pasangan={pasangan}
        nilai={nilai}
        onUbah={setNilai}
      />
      <div className="sticky bottom-0 -mx-5 mt-6 -mb-5 border-t border-garis bg-white px-5 py-3 md:-mx-7 md:-mb-7 md:px-7">
        <TombolAksi
          aksi={async (lama, isi) => {
            const hasil = await simpanTulisan(lama, isi);
            if (hasil.pesan) onTutup();
            return hasil;
          }}
          data={{ id: d.id, tulisan: JSON.stringify(nilai) }}
          gaya="utama"
        >
          Simpan tulisan
        </TombolAksi>
      </div>
    </Jendela>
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
  const [menulis, setMenulis] = useState(false);
  const pasangan = { wanita: d.wanita, pria: d.pria, tanggal: d.tanggal_acara };
  const tulisan = b?.tulisan ?? {};
  const dipilih = (b?.pilihan ?? [])
    .map((id) => bingkai.find((x) => x.id === id))
    .filter(Boolean);
  const dipakai = pasangTulisan(dipilih, tulisan);
  const namaBooth = {
    ...pasangan,
    wanita: tulisan.wanita || d.wanita,
    pria: tulisan.pria || d.pria,
  };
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
            <ul className="flex flex-wrap gap-2">
              {dipakai.map((x) => (
                <li key={x.id} className="w-16 text-center">
                  <MiniStrip bingkai={x} pasangan={namaBooth} />
                  <span className="mt-1 block truncate text-sm">{x.nama}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              {dipilih.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMenulis(true)}
                  className={`gap-2 ${gayaTombol("garis")}`}
                >
                  <PencilLine aria-hidden="true" size={18} />
                  Ubah nama dan tulisan
                </button>
              )}
              <button
                type="button"
                onClick={() => setGanti(true)}
                className={gayaTombol("teks")}
              >
                Ganti atau tambah template
              </button>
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
      {menulis && (
        <JendelaTulisan
          d={d}
          semua={dipilih}
          pasangan={pasangan}
          onTutup={() => setMenulis(false)}
        />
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
