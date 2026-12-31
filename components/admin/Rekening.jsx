"use client";

import { Landmark, QrCode } from "lucide-react";
import { useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { cariBank } from "@/lib/bank";
import { Kepala, Kosong } from "./Bagian";
import { FormAksi, Jendela, Kolom } from "./Formulir";
import PilihBank from "./PilihBank";
import TombolIkon from "./TombolIkon";
import TombolTambah from "./TombolTambah";
import { aturRekening, simpanRekening } from "./aksi";
import { KOLOM, gayaTombol } from "./gaya";
import { unggahFoto } from "./unggah";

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

const Kartu = ({ r, pemilik, alamatFoto, onUbah }) => (
  <li className="flex flex-col rounded-2xl bg-white p-4 lg:rounded-lg lg:border lg:border-garis lg:p-5">
    <div className="flex min-h-10 items-center justify-between gap-3">
      {r.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={r.logo}
          alt={r.nama}
          className="h-9 w-28 object-contain object-left"
        />
      ) : (
        <span className="flex items-center gap-2 text-lg font-bold">
          {r.jenis === "qris" && <QrCode aria-hidden="true" size={22} />}
          {r.nama}
        </span>
      )}
      <span
        className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${r.aktif ? "bg-hijau-muda text-hijau-tua" : "bg-kabut text-redup"}`}
      >
        {r.aktif ? "Dipakai" : "Disembunyikan"}
      </span>
    </div>
    <div className={`mt-3 flex-1 ${r.aktif ? "" : "opacity-55"}`}>
      {r.jenis === "qris" ? (
        r.gambar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={alamatFoto + r.gambar}
            alt={`Kode ${r.nama}`}
            className="mx-auto max-h-56 rounded-xl border border-garis object-contain"
          />
        )
      ) : (
        <p className="text-2xl font-bold tracking-[-0.01em] tabular-nums wrap-anywhere">
          {r.nomor}
        </p>
      )}
      {r.atas_nama && (
        <p
          className={`mt-0.5 text-redup ${r.jenis === "qris" ? "mt-2 text-center" : ""}`}
        >
          {r.jenis === "qris" ? "" : "atas nama "}
          <strong className="text-tinta">{r.atas_nama}</strong>
        </p>
      )}
    </div>
    {pemilik && (
      <div className="mt-3 flex justify-end border-t border-garis pt-2">
        <TombolIkon
          nama={`${r.nama} ${r.nomor}`}
          id={r.id}
          aktif={r.aktif}
          aksi={aturRekening}
          onUbah={onUbah}
          yakinHapus={`Hapus ${r.nama} ${r.nomor}? Pelanggan tidak akan melihatnya lagi.`}
        />
      </div>
    )}
  </li>
);

// Tujuan bayar ke Reka. Yang dipakai langsung muncul di halaman bayar pelanggan.
export default function Rekening({ rekening, pemilik, alamatFoto }) {
  const [dibuka, setDibuka] = useState(null);
  return (
    <>
      <Kepala
        judul="Rekening Reka"
        aksi={
          pemilik && (
            <TombolTambah
              apa="rekening atau QRIS"
              onClick={() => setDibuka({})}
            />
          )
        }
      >
        Pelanggan membayar ke sini. Perubahannya langsung tampil di halaman
        bayar.
      </Kepala>
      {rekening.length === 0 && (
        <Kosong>
          {pemilik
            ? "Belum ada. Tambahkan supaya pelanggan tahu harus bayar ke mana."
            : "Belum ada. Hanya admin utama yang bisa menambahkannya."}
        </Kosong>
      )}
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rekening.map((r) => (
          <Kartu
            key={r.id}
            r={r}
            pemilik={pemilik}
            alamatFoto={alamatFoto}
            onUbah={() => setDibuka(r)}
          />
        ))}
      </ul>
      {!pemilik && rekening.length > 0 && (
        <p className="mt-4 text-redup">
          Hanya admin utama yang bisa mengubahnya.
        </p>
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
