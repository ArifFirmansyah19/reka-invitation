"use client";

import {
  ClipboardList,
  ExternalLink,
  Eye,
  Trash2,
  WandSparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import IkonWa from "@/components/IkonWa";
import { hapusFormulir, terapkanFormulir } from "@/components/formulir/aksi";
import { WA_SALAH, nomorWa } from "@/lib/isian";
import { bagikanWhatsApp, tautanWhatsApp } from "@/lib/kontak";
import { sebutTambahan } from "@/lib/pesanAdmin";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Kepala, Kosong, Status } from "./Bagian";
import { Jendela, TombolAksi } from "./Formulir";
import SalinTeks from "./SalinTeks";
import { KOLOM, TOMBOL_WA, gayaTombol } from "./gaya";

const pesan = (nama, alamat) =>
  `Halo${nama ? ` ${nama}` : ""}, silakan isi data undangannya di sini, ya. Nama, acara, alamat, dan foto, lalu tekan Kirim ke admin:\n${alamat}`;

const pasangan = ({ isi }) =>
  isi.wanita || isi.pria
    ? `${isi.wanita || "?"} & ${isi.pria || "?"}`
    : "Belum ada nama";

// Satu link untuk semua pelanggan, seperti formulir pada umumnya
function LinkFormulir({ alamat }) {
  const [nomor, setNomor] = useState("");
  const [galat, setGalat] = useState("");
  const kirim = (e) => {
    e.preventDefault();
    const bersih = nomorWa(nomor);
    setGalat(bersih === null ? WA_SALAH.galat : "");
    if (bersih !== null)
      window.open(
        bagikanWhatsApp(bersih, pesan("", alamat)),
        "_blank",
        "noopener",
      );
  };
  return (
    <section className="mb-9 rounded-2xl bg-white p-4 lg:rounded-lg lg:border lg:border-garis lg:p-6">
      <h2 className="text-xl font-bold tracking-[-0.02em]">Link formulir</h2>
      <p className="mt-1 text-redup">
        Satu link untuk semua pelanggan. Yang mengisi tidak perlu punya akun.
      </p>
      <div className="mt-4 grid gap-x-8 gap-y-5 lg:grid-cols-2">
        <div className="grid content-start gap-2.5">
          <p className="flex min-h-13 items-center rounded-xl bg-kabut px-4 py-2.5 font-semibold wrap-anywhere lg:rounded-lg">
            {alamat.replace("https://", "")}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <SalinTeks nilai={alamat} className="px-3!">
              Salin link
            </SalinTeks>
            <a
              href={alamat}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-3! ${gayaTombol("garis")}`}
            >
              <ExternalLink aria-hidden="true" size={18} className="shrink-0" />
              Buka
            </a>
          </div>
        </div>
        <form
          onSubmit={kirim}
          noValidate
          className="grid content-start gap-2.5"
        >
          <input
            type="tel"
            value={nomor}
            onChange={(e) => setNomor(e.target.value)}
            maxLength={30}
            placeholder="Nomor WhatsApp pelanggan"
            aria-label="Nomor WhatsApp pelanggan"
            aria-invalid={Boolean(galat)}
            aria-describedby="ket-kirim-formulir"
            className={KOLOM}
          />
          <button type="submit" className={TOMBOL_WA}>
            <IkonWa className="size-5.5 shrink-0" />
            Kirim ke WhatsApp
          </button>
          <p
            id="ket-kirim-formulir"
            role={galat ? "alert" : undefined}
            className={`text-sm ${galat ? "font-semibold text-ceri" : "text-redup"}`}
          >
            {galat || "Nomornya kosong? Pilih penerimanya di WhatsApp."}
          </p>
        </form>
      </div>
    </section>
  );
}

const Baris = ({ nama, children }) =>
  children ? (
    <div className="border-b border-garis py-3 last:border-0">
      <dt className="text-sm text-redup">{nama}</dt>
      <dd className="font-semibold whitespace-pre-line wrap-anywhere">
        {children}
      </dd>
    </div>
  ) : null;

const jam = (a) =>
  [a.mulai, a.selesai].filter(Boolean).join(" sampai ") || "jamnya belum diisi";
const orang = (o = {}) =>
  [o.lengkap, o.keluarga, o.instagram && `@${o.instagram}`]
    .filter(Boolean)
    .join("\n");

function Isi({ f, tema, alamatFoto, onTutup }) {
  const { isi: b } = f;
  const m = b.isi ?? {};
  const foto = [
    m.foto?.utama,
    m.foto?.wanita,
    m.foto?.pria,
    ...(m.foto?.galeri ?? []),
  ].filter(Boolean);
  return (
    <Jendela judul={pasangan(f)} onTutup={onTutup}>
      {foto.length > 0 && (
        <ul className="mb-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {foto.map((x, i) => (
            <li key={i}>
              <a
                href={alamatFoto + x.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Buka foto ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={alamatFoto + x.url}
                  alt=""
                  loading="lazy"
                  className="aspect-3/4 w-full rounded-lg object-cover"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
      <dl>
        <Baris nama="Pemesan">
          {[f.nama, f.whatsapp && `+${f.whatsapp}`, f.email]
            .filter(Boolean)
            .join("\n")}
        </Baris>
        <Baris nama="Permintaan khusus">{f.permintaan}</Baris>
        <Baris nama="Tambahan">{sebutTambahan(f.tambahan)}</Baris>
        <Baris nama="Tema pilihan">
          {tema.find((t) => t.id === b.tema_id)?.nama}
        </Baris>
        <Baris nama="Mempelai wanita">{orang(m.wanita)}</Baris>
        <Baris nama="Mempelai pria">{orang(m.pria)}</Baris>
        <Baris nama="Tanggal">
          {b.tanggal_acara && uraiTanggal(b.tanggal_acara).panjang}
        </Baris>
        <Baris nama="Acara">
          {(m.acara ?? []).map((a) => `${a.nama}, ${jam(a)}`).join("\n")}
        </Baris>
        <Baris nama="Tempat">
          {[m.tempat?.nama, m.tempat?.alamat].filter(Boolean).join("\n")}
        </Baris>
        <Baris nama="Isi lainnya">
          {[
            m.kutipan?.teks && "kutipan",
            m.cerita?.length && `${m.cerita.length} cerita`,
            m.amplop?.length && `${m.amplop.length} rekening hadiah`,
            m.turut?.length && `${m.turut.length} turut mengundang`,
          ]
            .filter(Boolean)
            .join(", ")}
        </Baris>
      </dl>
    </Jendela>
  );
}

function Kartu({ f, tema, situs, alamatFoto }) {
  const [lihat, setLihat] = useState(false);
  const alamat = `${situs}/isi/${f.kode}`;
  const masuk = f.status === "terkirim";
  const jadi = f.status === "diterapkan";
  const foto = f.isi.isi?.foto?.utama;
  const wa = tautanWhatsApp(
    f.whatsapp,
    `Halo ${f.nama}, saya admin Reka. Soal undangan ${pasangan(f)}:`,
  );
  return (
    <li className="flex min-w-0 flex-col rounded-2xl bg-white p-4 lg:rounded-lg lg:border lg:border-garis lg:p-5">
      <div className="flex gap-4">
        <span
          aria-hidden="true"
          className="grid h-26 w-20 shrink-0 place-items-center rounded-xl bg-kabut text-tepi"
          style={
            foto && {
              background: `url("${alamatFoto + foto.url}") 50% ${foto.y}% / cover`,
            }
          }
        >
          {!foto && <ClipboardList size={24} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Status id={`formulir_${f.status}`} />
            <div className="-mt-1.5 -mr-1.5">
              <TombolAksi
                aksi={hapusFormulir}
                data={{ id: f.id }}
                gaya="ikon"
                label={`Hapus formulir ${f.nama || pasangan(f)}`}
                yakin={
                  jadi
                    ? "Formulirnya saja yang dihapus. Undangannya tetap ada. Lanjutkan?"
                    : "Isi dan foto di formulir ini ikut terhapus, dan linknya tidak bisa dibuka lagi. Lanjutkan?"
                }
              >
                <Trash2 aria-hidden="true" size={19} />
              </TombolAksi>
            </div>
          </div>
          <h2 className="mt-0.5 text-xl leading-tight font-bold tracking-[-0.02em] wrap-anywhere">
            {pasangan(f)}
          </h2>
          <p className="mt-0.5 text-sm text-redup wrap-anywhere">
            {f.nama ? `Dari ${f.nama}, ` : ""}
            {uraiTanggal(hariJakarta(f.dikirim_pada ?? f.dibuat_pada)).pendek}
          </p>
        </div>
      </div>
      <div className="mt-auto grid gap-2.5 pt-4 [&_:is(form,button)]:w-full">
        {masuk && (
          <>
            <TombolAksi
              aksi={terapkanFormulir}
              data={{ id: f.id }}
              gaya="utama"
            >
              <WandSparkles aria-hidden="true" size={19} />
              Terapkan jadi undangan
            </TombolAksi>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setLihat(true)}
                className={`px-3! ${wa ? "" : "col-span-2"} ${gayaTombol("garis")}`}
              >
                <Eye aria-hidden="true" size={19} />
                Lihat isi
              </button>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-3! ${TOMBOL_WA}`}
                >
                  <IkonWa className="size-5.5 shrink-0" />
                  WhatsApp
                </a>
              )}
            </div>
          </>
        )}
        {f.status === "baru" && (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setLihat(true)}
              className={`px-3! ${gayaTombol("garis")}`}
            >
              <Eye aria-hidden="true" size={19} />
              Lihat isi
            </button>
            <a
              href={bagikanWhatsApp(
                f.whatsapp,
                `Halo${f.nama ? ` ${f.nama}` : ""}, isian undangannya belum selesai. Lanjutkan di sini, ya:\n${alamat}`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-3! ${TOMBOL_WA}`}
            >
              <IkonWa className="size-5.5 shrink-0" />
              Ingatkan
            </a>
          </div>
        )}
        {jadi &&
          (f.undangan_id ? (
            <Link
              href={`/admin/undangan/${f.undangan_id}`}
              className={gayaTombol("garis")}
            >
              Buka undangannya
            </Link>
          ) : (
            <p className="text-redup">Undangannya sudah dihapus.</p>
          ))}
      </div>
      {lihat && (
        <Isi
          f={f}
          tema={tema}
          alamatFoto={alamatFoto}
          onTutup={() => setLihat(false)}
        />
      )}
    </li>
  );
}

const KELOMPOK = [
  ["terkirim", "Siap diterapkan"],
  ["baru", "Belum selesai diisi"],
  ["diterapkan", "Sudah jadi undangan"],
];

export default function FormulirMasuk({ formulir, ...sisa }) {
  return (
    <>
      <Kepala judul="Formulir" />
      <LinkFormulir alamat={`${sisa.situs}/isi`} />
      {formulir.length === 0 && (
        <Kosong>Belum ada isian yang masuk. Kirim linknya ke pelanggan.</Kosong>
      )}
      {KELOMPOK.map(([status, nama]) => {
        const isi = formulir.filter((f) => f.status === status);
        return (
          isi.length > 0 && (
            <section key={status} className="mb-9">
              <h2 className="mb-3.5 text-xl font-bold tracking-[-0.02em]">
                {nama} ({isi.length})
              </h2>
              <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {isi.map((f) => (
                  <Kartu key={f.id} f={f} {...sisa} />
                ))}
              </ul>
            </section>
          )
        );
      })}
    </>
  );
}
