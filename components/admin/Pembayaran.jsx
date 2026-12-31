"use client";

import { Landmark, QrCode } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { cariBank } from "@/lib/bank";
import { tautanWhatsApp } from "@/lib/kontak";
import { rupiah } from "@/lib/paket";
import { barisTagihan } from "@/lib/tagihan";
import { TAMBAHAN } from "@/lib/tambahan";
import { hariJakarta, uraiTanggal } from "@/lib/tanggal";
import { Kepala, Kosong, Status } from "./Bagian";
import KirimInvoice from "./KirimInvoice";
import { FormAksi, Jendela, Kolom, TombolAksi } from "./Formulir";
import PilihBank from "./PilihBank";
import TombolIkon from "./TombolIkon";
import TombolTambah from "./TombolTambah";
import { aturRekening, prosesBukti, simpanRekening } from "./aksi";
import { DAFTAR, KOLOM, gayaTombol } from "./gaya";
import { unggahFoto } from "./unggah";

const JUDUL = "mb-4 text-xl font-bold tracking-[-0.02em]";
const pasangan = ({ pesanan: p }) =>
  p.undangan ? `${p.undangan.wanita} & ${p.undangan.pria}` : p.nama;

function Bukti({ b }) {
  const p = b.pesanan;
  const [tolak, setTolak] = useState(false);
  const rincian = barisTagihan(b.rincian, p.paket_nama);
  const wa = tautanWhatsApp(
    p.whatsapp,
    `Halo ${p.nama}, soal bukti bayar undangan ${pasangan(b)}:`,
  );
  return (
    <li className="grid gap-5 rounded-2xl bg-white p-4 sm:grid-cols-[190px_1fr] lg:rounded lg:border lg:border-garis lg:p-5">
      {b.foto ? (
        <a
          href={b.foto}
          target="_blank"
          rel="noreferrer"
          className={`block rounded-xl bg-kabut lg:rounded ${FOKUS}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={b.foto}
            alt={`Bukti bayar ${pasangan(b)}, buka ukuran penuh`}
            className="mx-auto max-h-72 object-contain"
          />
        </a>
      ) : (
        <p className="grid min-h-32 place-items-center bg-kabut p-3 text-center text-redup">
          Foto belum bisa dibuka
        </p>
      )}
      <div>
        <h3 className="text-lg font-bold">
          {TAMBAHAN[b.untuk] && `${TAMBAHAN[b.untuk].nama}, `}
          {pasangan(b)}
        </h3>
        <p className="text-3xl font-extrabold tracking-[-0.03em]">
          {rupiah(b.jumlah)}
        </p>
        {rincian.length > 1 && (
          <ul className="mt-1.5 max-w-72">
            {rincian.map((r) => (
              <li key={r.id} className="flex justify-between gap-4">
                <span>{r.nama}</span>
                <span className="tabular-nums">{rupiah(r.harga)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-1">
          Ke {b.tujuan}, dikirim{" "}
          {uraiTanggal(hariJakarta(b.dibuat_pada)).pendek}
        </p>
        {b.catatan && <p className="mt-1 text-redup">Catatan: {b.catatan}</p>}
        {b.untuk === "undangan" &&
          (b.rincian.undangan ?? b.jumlah) !== p.harga && (
            <p className="mt-1 font-semibold text-ceri">
              Harga pesanannya sekarang {rupiah(p.harga)}.
            </p>
          )}
        <div className="mt-2 flex flex-wrap gap-2">
          <Link
            href={`/admin/pesanan/${p.nomor}`}
            className={`${TAUTAN} ${FOKUS}`}
          >
            Pesanan no. {p.nomor}
          </Link>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className={`${TAUTAN} ${FOKUS}`}
            >
              Chat WhatsApp
            </a>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-start gap-3">
          {tolak ? (
            <FormAksi
              aksi={(lama, isi) => {
                isi.set("id", b.id);
                isi.set("tindakan", "tolak");
                return prosesBukti(lama, isi);
              }}
              tombol="Tolak bukti"
              className="w-full"
            >
              <Kolom
                label="Alasan ditolak"
                ket="Dibaca pelanggan di halaman bayarnya."
              >
                <input
                  name="alasan"
                  required
                  maxLength={300}
                  placeholder="Misalnya: uangnya belum masuk, atau fotonya buram"
                  className={KOLOM}
                />
              </Kolom>
            </FormAksi>
          ) : (
            <TombolAksi
              aksi={prosesBukti}
              data={{ id: b.id, tindakan: "terima" }}
              gaya="utama"
              yakin={`Pastikan ${rupiah(b.jumlah)} sudah benar-benar masuk ke ${b.tujuan}. Pelanggan langsung dikabari. Tandai lunas?`}
            >
              Uangnya sudah masuk
            </TombolAksi>
          )}
          <button
            type="button"
            onClick={() => setTolak(!tolak)}
            className={gayaTombol(tolak ? "teks" : "garis")}
          >
            {tolak ? "Tidak jadi menolak" : "Tolak"}
          </button>
        </div>
      </div>
    </li>
  );
}

const JENIS = [
  {
    id: "bank",
    nama: "Bank atau dompet",
    ket: "Transfer ke nomor",
    Ikon: Landmark,
  },
  { id: "qris", nama: "QRIS", ket: "Pindai kode", Ikon: QrCode },
];

function FormRekening({ r, alamatFoto, onTutup }) {
  const [jenis, setJenis] = useState(r.jenis ?? "bank");
  const [bank, setBank] = useState(r.jenis === "bank" ? r.nama : "");
  const dompet = cariBank(bank)?.dompet;
  const [gambar, setGambar] = useState({
    berkas: r.gambar ?? "",
    tampil: r.gambar ? alamatFoto + r.gambar : "",
  });
  const [proses, setProses] = useState(false);
  const [kabar, setKabar] = useState("");
  const qris = jenis === "qris";
  return (
    <Jendela
      judul={r.id ? "Ubah tujuan bayar" : "Tambah tujuan bayar"}
      onTutup={onTutup}
    >
      <FormAksi
        aksi={simpanRekening}
        tombol="Simpan"
        terkunci={proses || (!qris && !bank)}
        onBerhasil={onTutup}
      >
        <input type="hidden" name="id" value={r.id ?? ""} />
        <input type="hidden" name="gambar" value={gambar.berkas} />
        <div className="grid gap-4">
          <input type="hidden" name="jenis" value={jenis} />
          <div
            role="group"
            aria-label="Jenis"
            className="grid grid-cols-2 gap-3"
          >
            {JENIS.map(({ id, nama, ket, Ikon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={jenis === id}
                onClick={() => setJenis(id)}
                className={`flex cursor-pointer flex-col items-start gap-2 rounded-xl border-[1.5px] p-4 text-left transition-colors ${jenis === id ? "border-ceri bg-ceri-muda" : "border-garis hover:border-tepi"} ${FOKUS}`}
              >
                <Ikon aria-hidden="true" size={24} />
                <span className="leading-tight">
                  <span className="block font-bold">{nama}</span>
                  <span className="text-sm text-redup">{ket}</span>
                </span>
              </button>
            ))}
          </div>
          {qris ? (
            <Kolom label="Nama">
              <input
                name="nama"
                required
                maxLength={40}
                defaultValue={r.jenis === "qris" ? r.nama : "QRIS"}
                className={KOLOM}
              />
            </Kolom>
          ) : (
            <>
              <input type="hidden" name="nama" value={bank} />
              <PilihBank
                nilai={bank}
                onPilih={(nama) => setBank(nama.slice(0, 40))}
              />
            </>
          )}
          {!qris && (
            <Kolom
              label={dompet ? "Nomor HP yang terdaftar" : "Nomor rekening"}
            >
              <input
                name="nomor"
                required
                inputMode={
                  cariBank(bank)?.jenis === "lain" ? "text" : "numeric"
                }
                autoComplete="off"
                maxLength={40}
                defaultValue={r.nomor}
                className={KOLOM}
              />
            </Kolom>
          )}
          <Kolom
            label={qris ? "Nama merchant" : "Atas nama"}
            ket={qris ? "Boleh dikosongkan." : undefined}
          >
            <input
              name="atas_nama"
              required={!qris}
              autoComplete="off"
              maxLength={80}
              defaultValue={r.atas_nama}
              className={KOLOM}
            />
          </Kolom>
          {qris && (
            <div>
              {gambar.tampil && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={gambar.tampil}
                  alt="Kode QRIS"
                  className="mb-3 max-h-80 rounded border border-garis"
                />
              )}
              <label
                className={`${gayaTombol("garis")} focus-within:outline-3`}
              >
                {proses
                  ? "Mengunggah"
                  : gambar.berkas
                    ? "Ganti gambar QRIS"
                    : "Unggah gambar QRIS"}
                <input
                  type="file"
                  accept="image/*"
                  disabled={proses}
                  className="sr-only"
                  onChange={async (e) => {
                    const file = e.target.files[0];
                    e.target.value = "";
                    if (!file) return;
                    setProses(true);
                    setKabar("");
                    try {
                      setGambar(await unggahFoto("undangan", file));
                    } catch (galat) {
                      setKabar(galat.message);
                    }
                    setProses(false);
                  }}
                />
              </label>
              <p className="mt-2 text-sm text-redup">
                Coba pindai dulu dengan HP lain sebelum dipakai.
              </p>
              <p
                role="alert"
                className="mt-2 font-semibold text-ceri empty:hidden"
              >
                {kabar}
              </p>
            </div>
          )}
        </div>
      </FormAksi>
    </Jendela>
  );
}

export default function Pembayaran({
  pembayaran,
  rekening,
  invoice,
  situs,
  pemilik,
  alamatFoto,
}) {
  const [dibuka, setDibuka] = useState(null);
  const menunggu = pembayaran.filter((b) => b.status === "menunggu");
  const selesai = pembayaran.filter((b) => b.status !== "menunggu");
  return (
    <>
      <Kepala
        judul="Pembayaran"
        aksi={
          pemilik && (
            <TombolTambah
              apa="rekening atau QRIS"
              onClick={() => setDibuka({})}
            />
          )
        }
      />
      <section>
        <h2 className={JUDUL}>
          {menunggu.length
            ? `${menunggu.length} bukti perlu dicek`
            : "Bukti masuk"}
        </h2>
        {menunggu.length === 0 && (
          <Kosong>
            Belum ada bukti baru. Bukti dari pelanggan muncul di sini.
          </Kosong>
        )}
        <ul className="grid gap-4 xl:grid-cols-2">
          {menunggu.map((b) => (
            <Bukti key={b.id} b={b} />
          ))}
        </ul>
      </section>

      <KirimInvoice daftar={invoice} situs={situs} />

      <section className="mt-10">
        <h2 className={JUDUL}>Rekening dan QRIS</h2>
        {rekening.length === 0 && (
          <Kosong>
            {pemilik
              ? "Belum ada. Tambahkan supaya pelanggan tahu harus bayar ke mana."
              : "Belum ada. Hanya admin utama yang bisa menambahkannya."}
          </Kosong>
        )}
        <ul className={rekening.length ? DAFTAR : ""}>
          {rekening.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-garis py-3.5"
            >
              {r.gambar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={alamatFoto + r.gambar}
                  alt=""
                  className="size-14 rounded border border-garis object-cover"
                />
              )}
              {r.logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.logo} alt="" className="h-9 w-18 object-contain" />
              )}
              <div className={`mr-auto min-w-0 ${r.aktif ? "" : "opacity-55"}`}>
                <p className="text-lg leading-snug font-bold wrap-anywhere">
                  {r.nama} {r.nomor}
                </p>
                <p className="text-sm text-redup">
                  {r.atas_nama && `atas nama ${r.atas_nama}`}
                  {!r.aktif && `${r.atas_nama ? ", " : ""}nonaktif`}
                </p>
              </div>
              {pemilik && (
                <TombolIkon
                  nama={`${r.nama} ${r.nomor}`}
                  id={r.id}
                  aktif={r.aktif}
                  aksi={aturRekening}
                  onUbah={() => setDibuka(r)}
                  yakinHapus={`Hapus ${r.nama} ${r.nomor}? Pelanggan tidak akan melihatnya lagi.`}
                />
              )}
            </li>
          ))}
        </ul>
      </section>

      {selesai.length > 0 && (
        <section className="mt-10">
          <h2 className={JUDUL}>Sudah dicek</h2>
          <ul className={DAFTAR}>
            {selesai.map((b) => (
              <li
                key={b.id}
                className="flex items-center gap-4 border-b border-garis py-3.5"
              >
                <div className="mr-auto min-w-0">
                  <Link
                    href={`/admin/pesanan/${b.pesanan.nomor}`}
                    className={`font-bold hover:text-ceri ${FOKUS}`}
                  >
                    {pasangan(b)}
                  </Link>
                  <p className="text-sm text-redup wrap-anywhere">
                    {TAMBAHAN[b.untuk] && `${TAMBAHAN[b.untuk].nama}, `}
                    {b.rincian.booth && "dengan RekaBooth, "}
                    {b.rincian.suara && "dengan RekaVoice, "}
                    {b.rincian.galeri && "dengan GaleryManten, "}
                    {rupiah(b.jumlah)}, {b.tujuan}
                    {b.alasan && `. ${b.alasan}`}
                  </p>
                </div>
                {b.foto && (
                  <a
                    href={b.foto}
                    target="_blank"
                    rel="noreferrer"
                    className={`${TAUTAN} ${FOKUS}`}
                  >
                    Bukti
                  </a>
                )}
                <Status id={b.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {dibuka && (
        <FormRekening
          r={dibuka}
          alamatFoto={alamatFoto}
          onTutup={() => setDibuka(null)}
        />
      )}
    </>
  );
}
