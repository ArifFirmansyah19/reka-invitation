"use client";

import { Bookmark, Download } from "lucide-react";
import { useState } from "react";
import Bintang from "@/components/Bintang";
import { FOKUS } from "@/components/landing/gaya";
import { UKURAN, gambarCerita } from "@/lib/feed";
import { uraiTanggal } from "@/lib/tanggal";
import { Kosong, Status } from "./Bagian";
import { Jendela, TombolAksi } from "./Formulir";
import { aturTestimoni } from "./aksi";
import { gayaTombol } from "./gaya";
import Kanvas, { TombolHasil } from "./konten/Kanvas";
import Pilihan, { Geser } from "./konten/Pilihan";

const STATUS = { menunggu: "baru", tampil: "tampil", tolak: "sembunyi" };
const SARING = {
  semua: ["Semua", () => true],
  baru: ["Perlu dicek", (t) => t.status === "menunggu"],
  tampil: ["Tampil di website", (t) => t.status === "tampil"],
  disimpan: ["Disimpan", (t) => t.disimpan],
};
const NAMA_UKURAN = Object.fromEntries(
  Object.entries(UKURAN).map(([id, u]) => [id, u.nama]),
);
const SEKALI = 12;

const bahan = (t, instagram, atur) => ({
  ukuran: "feed",
  y: 30,
  foto: t.foto,
  rating: t.rating,
  teks: t.isi,
  nama: t.nama,
  instagram,
  ...atur,
});

function Unduh({ t, instagram, onTutup }) {
  const [atur, setAtur] = useState({ ukuran: "feed", y: 30 });
  const [kanvas, setKanvas] = useState(null);
  const ubah = (baru) => setAtur((lama) => ({ ...lama, ...baru }));
  return (
    <Jendela judul={t.nama} onTutup={onTutup}>
      <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Kanvas
          gambar={gambarCerita}
          data={bahan(t, instagram, atur)}
          onJadi={setKanvas}
          label={`Gambar testimoni ${t.nama}`}
          kelas={`self-start rounded-lg max-sm:mx-auto ${atur.ukuran === "story" ? "max-sm:w-[52vw]" : "max-sm:w-[70vw]"}`}
        />
        <div className="flex min-w-0 flex-col gap-5">
          <Pilihan
            label="Ukuran"
            isi={NAMA_UKURAN}
            nilai={atur.ukuran}
            onPilih={(ukuran) => ubah({ ukuran })}
          />
          {t.foto && (
            <Geser
              label="Geser foto naik turun"
              nilai={atur.y}
              onUbah={(y) => ubah({ y })}
            />
          )}
          <p className={t.boleh_ig ? "text-redup" : "font-semibold text-ceri"}>
            {t.boleh_ig
              ? "Pasangan ini mengizinkan diposting di Instagram."
              : "Pasangan ini belum mengizinkan diposting di Instagram. Tanyakan dulu sebelum memostingnya."}
          </p>
          <TombolHasil
            kanvas={kanvas}
            nama={`Reka testimoni ${atur.ukuran} ${t.nama.replace("&", "dan")}.jpg`}
          />
        </div>
      </div>
    </Jendela>
  );
}

function Kartu({ t, instagram, onUnduh }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl bg-white lg:border lg:border-garis">
      <button
        type="button"
        onClick={onUnduh}
        aria-label={`Atur dan unduh gambar ${t.nama}`}
        className={`block w-full cursor-pointer ${FOKUS}`}
      >
        <Kanvas
          malas
          gambar={gambarCerita}
          data={bahan(t, instagram)}
          label={`Gambar testimoni ${t.nama}`}
        />
      </button>
      <div className="flex flex-1 flex-col items-start p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Status id={STATUS[t.status]} />
          <Status id={t.boleh_ig ? "ig_boleh" : "ig_tidak"} />
        </div>
        <p className="mt-3 text-lg leading-tight font-bold">{t.nama}</p>
        <p className="mb-2 text-sm text-redup">
          {t.tema && `Tema ${t.tema}, `}
          {uraiTanggal(t.hari).pendek}
        </p>
        {t.rating && <Bintang n={t.rating} />}
        <p className="mt-2 mb-5 text-pretty wrap-anywhere">{t.isi}</p>
        <div className="mt-auto flex w-full flex-wrap gap-2">
          <button
            type="button"
            onClick={onUnduh}
            className={gayaTombol("utama")}
          >
            <Download aria-hidden="true" size={19} />
            Unduh gambar
          </button>
          <TombolAksi
            aksi={aturTestimoni}
            data={{
              id: t.id,
              tindakan: t.status === "tampil" ? "sembunyikan" : "tampilkan",
            }}
          >
            {t.status === "tampil" ? "Sembunyikan" : "Tampilkan di website"}
          </TombolAksi>
          <TombolAksi
            aksi={aturTestimoni}
            data={{ id: t.id, tindakan: t.disimpan ? "lepas" : "simpan" }}
            gaya="teks"
          >
            <Bookmark
              aria-hidden="true"
              size={18}
              className={t.disimpan ? "fill-current" : ""}
            />
            {t.disimpan ? "Disimpan" : "Simpan"}
          </TombolAksi>
          <TombolAksi
            aksi={aturTestimoni}
            data={{ id: t.id, tindakan: "hapus" }}
            gaya="teks"
            yakin={`Hapus testimoni ${t.nama} beserta fotonya? Tidak bisa dikembalikan.`}
          >
            Hapus
          </TombolAksi>
        </div>
      </div>
    </li>
  );
}

export default function TestimoniPelanggan({ daftar, instagram }) {
  const [saring, setSaring] = useState("semua");
  const [tampil, setTampil] = useState(SEKALI);
  const [dipilih, setDipilih] = useState(null);
  const hasil = daftar.filter(SARING[saring][1]);
  const terpilih = daftar.find((t) => t.id === dipilih);
  if (!daftar.length)
    return (
      <Kosong>
        Belum ada testimoni. Pelanggan mengirimnya dari menu Testimoni di
        akunnya, setelah undangannya tayang.
      </Kosong>
    );
  return (
    <>
      <div className="mb-6">
        <Pilihan
          sembunyi
          label="Saring testimoni"
          isi={Object.fromEntries(
            Object.entries(SARING).map(([id, [nama, cocok]]) => [
              id,
              `${nama} (${daftar.filter(cocok).length})`,
            ]),
          )}
          nilai={saring}
          onPilih={(s) => {
            setSaring(s);
            setTampil(SEKALI);
          }}
        />
      </div>
      {hasil.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-3">
          {hasil.slice(0, tampil).map((t) => (
            <Kartu
              key={t.id}
              t={t}
              instagram={instagram}
              onUnduh={() => setDipilih(t.id)}
            />
          ))}
        </ul>
      ) : (
        <Kosong>Belum ada di bagian ini.</Kosong>
      )}
      {hasil.length > tampil && (
        <button
          type="button"
          onClick={() => setTampil(tampil + SEKALI)}
          className={`mt-8 ${gayaTombol("garis")}`}
        >
          Tampilkan lagi
        </button>
      )}
      {terpilih && (
        <Unduh
          t={terpilih}
          instagram={instagram}
          onTutup={() => setDipilih(null)}
        />
      )}
    </>
  );
}
