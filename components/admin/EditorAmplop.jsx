"use client";

import { useState } from "react";
import { Kolom } from "./Formulir";
import { KOLOM, gayaTombol } from "./gaya";
import { unggahFoto } from "./unggah";

const PILIHAN = [
  "BCA",
  "BRI",
  "BNI",
  "Mandiri",
  "BSI",
  "BTN",
  "CIMB Niaga",
  "Permata",
  "SeaBank",
  "Bank Jago",
  "DANA",
  "OVO",
  "GoPay",
  "ShopeePay",
  "LinkAja",
];
const MAKS = 8;

function UnggahQris({ a, alamat, onGanti }) {
  const [proses, setProses] = useState(false);
  const [kabar, setKabar] = useState("");
  return (
    <div className="sm:col-span-2">
      {a.gambar && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={alamat(a.gambar)}
          alt="Gambar QRIS"
          className="mb-3 w-full max-w-52 rounded border border-garis"
        />
      )}
      <label className={`${gayaTombol("garis")} focus-within:outline-3`}>
        {proses
          ? "Mengunggah"
          : a.gambar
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
              const { berkas, tampil } = await unggahFoto("undangan", file);
              onGanti(berkas, tampil);
            } catch (galat) {
              setKabar(galat.message);
            }
            setProses(false);
          }}
        />
      </label>
      <p role="alert" className="mt-2 font-semibold text-ceri empty:hidden">
        {kabar}
      </p>
    </div>
  );
}

// Rekening, dompet digital, dan QRIS untuk hadiah tamu
export default function EditorAmplop({ daftar, alamat, onUbah, onTampil }) {
  const ganti = (i, baru) =>
    onUbah((lama) => lama.map((a, n) => (n === i ? { ...a, ...baru } : a)));
  const tambah = (baru) =>
    onUbah((lama) => [...lama, { bank: "", nama: "", ...baru }]);
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold tracking-[-0.02em]">Amplop digital</h2>
      <p className="mt-1 mb-4 text-redup">
        Rekening, DANA, OVO, QRIS, dan lainnya. Boleh lebih dari satu. Tidak
        tampil kalau kosong.
      </p>
      <datalist id="pilihan-amplop">
        {PILIHAN.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
      {daftar.map((a, i) => (
        <div
          key={i}
          className="mb-5 grid gap-x-4 gap-y-3 border-b border-garis pb-4 sm:grid-cols-2"
        >
          <Kolom
            label={
              a.jenis === "qris" ? "Nama QRIS" : "Bank atau dompet digital"
            }
          >
            <input
              maxLength={40}
              autoComplete="off"
              list={a.jenis === "qris" ? undefined : "pilihan-amplop"}
              value={a.bank}
              onChange={(e) => ganti(i, { bank: e.target.value })}
              placeholder={a.jenis === "qris" ? "QRIS" : "Pilih atau tulis"}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Atas nama">
            <input
              maxLength={80}
              autoComplete="off"
              value={a.nama}
              onChange={(e) => ganti(i, { nama: e.target.value })}
              className={KOLOM}
            />
          </Kolom>
          {a.jenis === "qris" ? (
            <UnggahQris
              a={a}
              alamat={alamat}
              onGanti={(gambar, tampil) => {
                onTampil(gambar, tampil);
                ganti(i, { gambar });
              }}
            />
          ) : (
            <Kolom label="Nomor" className="sm:col-span-2">
              <input
                maxLength={40}
                inputMode="numeric"
                autoComplete="off"
                value={a.nomor ?? ""}
                onChange={(e) => ganti(i, { nomor: e.target.value })}
                placeholder="Nomor rekening atau nomor HP"
                className={KOLOM}
              />
            </Kolom>
          )}
          <button
            type="button"
            onClick={() => onUbah((lama) => lama.filter((_, n) => n !== i))}
            aria-label={`Hapus ${a.bank || `amplop ${i + 1}`}`}
            className={`${gayaTombol("teks")} justify-self-start`}
          >
            Hapus
          </button>
        </div>
      ))}
      {daftar.length < MAKS && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => tambah({ jenis: "nomor", nomor: "" })}
            className={gayaTombol("garis")}
          >
            Tambah rekening atau dompet
          </button>
          <button
            type="button"
            onClick={() => tambah({ jenis: "qris", gambar: "" })}
            className={gayaTombol("garis")}
          >
            Tambah QRIS
          </button>
        </div>
      )}
    </section>
  );
}
