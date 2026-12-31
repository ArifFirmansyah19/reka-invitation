"use client";

import {
  ArrowLeft,
  CirclePlay,
  ExternalLink,
  PencilLine,
  Plus,
  QrCode,
} from "lucide-react";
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
import PasangBooth from "./PasangBooth";
import KisiTemplate, { BarPilihan } from "./KisiTemplate";
import { PilihTambahan, TambahanMenunggu, bisaTambah } from "./TambahTemplate";
import SalinLink from "./SalinLink";
import UbahTulisan from "./UbahTulisan";
import { aturTambahan, pilihTemplate, simpanTulisan } from "./aksi";

// Setelah lunas, jumlah template mengikuti yang sudah dibayar
const sudahDibayar = (d) => !d.termasuk && Boolean(d.booth?.lunas_pada);

function PilihBingkai({ d, bingkai, pasangan, onBeres }) {
  const maks = d.jatah;
  const terkunci = sudahDibayar(d);
  // Urutannya mengikuti urutan dipilih, dan begitu juga yang dilihat tamu
  const [pilih, setPilih] = useState(() =>
    (d.booth?.pilihan ?? []).filter((id) => bingkai.some((b) => b.id === id)),
  );
  const penuh = pilih.length >= maks;
  const tekan = (id) =>
    setPilih((lama) =>
      lama.includes(id)
        ? lama.filter((x) => x !== id)
        : lama.length < maks
          ? [...lama, id]
          : lama,
    );
  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold tracking-[-0.02em]">
          {terkunci
            ? `Pilih ${maks} template`
            : `Pilih sampai ${maks} template`}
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
        Ketuk kartunya untuk memilih, ketuk lagi untuk melepas. Tamu bebas
        memilih salah satunya sebelum jepret. Nomor 1 tampil lebih dulu. Nama
        dan tulisannya bisa kamu ganti, desainnya tidak bisa direvisi.{" "}
        {terkunci
          ? "Boleh ditukar kapan saja."
          : d.termasuk
            ? "Bisa diganti kapan saja."
            : `Harganya ${rupiah(d.satuan)} per template. Setelah dibayar masih bisa ditukar.`}
      </p>
      <KisiTemplate
        bingkai={bingkai}
        pilih={pilih}
        penuh={penuh}
        pasangan={pasangan}
        onTekan={tekan}
      />
      <BarPilihan
        ringkas={
          !pilih.length ? (
            "Pilih templatenya"
          ) : d.termasuk || terkunci ? (
            `${pilih.length} dari ${maks} dipilih`
          ) : (
            <>
              <span className="block text-sm font-normal text-redup">
                {pilih.length} x {rupiah(d.satuan)}
              </span>
              <span className="block text-xl font-extrabold tracking-[-0.03em]">
                {rupiah(pilih.length * d.satuan)}
              </span>
            </>
          )
        }
      >
        {pilih.length > 0 && (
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
        )}
      </BarPilihan>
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
  asal,
  pilih,
  admin = false,
}) {
  const b = d.booth;
  // Tetap di alur memasang sampai selesai, walaupun datanya sudah masuk
  const [memasang] = useState(!b && !admin && !d.batal);
  const [cara, setCara] = useState(false);
  const [ganti, setGanti] = useState(false);
  const [tambah, setTambah] = useState(false);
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
  // Jatah yang sudah dibayar dipakai dulu lewat Ganti template
  const sisaJatah = sudahDibayar(d) && b.pilihan.length < d.jatah;
  const boleh = sudahDibayar(d) && !admin && !d.tambah && bisaTambah(d);

  return (
    <>
      <Link href={dasar} className={`max-lg:hidden! ${TAUTAN} mb-3 ${FOKUS}`}>
        <ArrowLeft aria-hidden="true" size={18} />
        Kembali ke undangan
      </Link>
      <section className="mb-5 rounded-3xl bg-ceri-tua p-5 text-white lg:rounded-lg lg:p-8">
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
              {d.termasuk
                ? "Sudah termasuk di undanganmu"
                : `${rupiah(d.satuan)} per template`}
            </p>
          )}
          {!admin && !d.batal && !memasang && (
            <Link
              href={`/pratinjau/${d.id}/booth`}
              className={gayaTombol("garis")}
            >
              Coba seperti tamu
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCara(true)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded bg-white/15 px-4 font-bold transition-colors hover:bg-white hover:text-tinta outline-offset-3 focus-visible:outline-3 focus-visible:outline-white"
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
      ) : memasang ? (
        <PasangBooth d={d} bingkai={bingkai} asal={asal} dicoba={pilih} />
      ) : tambah && b ? (
        <PilihTambahan
          d={d}
          bingkai={bingkai}
          pasangan={pasangan}
          onBatal={() => setTambah(false)}
        />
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
              {boleh && (
                <button
                  type="button"
                  onClick={() => (sisaJatah ? setGanti(true) : setTambah(true))}
                  className={gayaTombol("utama")}
                >
                  <Plus aria-hidden="true" size={20} strokeWidth={2.6} />
                  Tambah template
                </button>
              )}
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
                {sudahDibayar(d)
                  ? "Ganti template"
                  : "Ganti atau tambah template"}
              </button>
            </div>
            {sisaJatah && !admin && (
              <p className="mt-3 text-redup">
                Masih ada {d.jatah - b.pilihan.length} template yang sudah
                dibayar dan belum dipilih.
              </p>
            )}
            {d.tambah && (
              <TambahanMenunggu
                d={d}
                bingkai={bingkai}
                dasar={dasar}
                admin={admin}
                onUbah={() => setTambah(true)}
              />
            )}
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
              <div className="mt-4 flex flex-wrap gap-3 border-t border-garis pt-4">
                {sudahDibayar(d) && !d.tambah && d.jatah < 10 && (
                  <TombolAksi
                    aksi={aturTambahan}
                    data={{ id: d.id, untuk: "booth", tindakan: "tambah" }}
                    yakin={`Pastikan ${rupiah(d.satuan)} sudah masuk. Tambah jatah jadi ${d.jatah + 1} template?`}
                  >
                    Tambah 1 template
                  </TombolAksi>
                )}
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
          tombolAkhir="Mengerti"
          onTutup={() => setCara(false)}
        />
      )}
    </>
  );
}
