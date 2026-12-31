"use client";

import { Pencil } from "lucide-react";
import dynamic from "next/dynamic";
import { useContext, useState } from "react";
import { gayaTombol } from "@/components/admin/gaya";
import { Pengunggah } from "@/components/admin/unggah";
import { siapkanFoto } from "@/lib/foto";

// Baru dimuat waktu ada foto yang disunting
const EditorFoto = dynamic(() => import("./EditorFoto"), { ssr: false });

// Penyunting beserta penyimpanannya. baru: { url, file } untuk foto yang baru
// dipilih, kosong berarti menyunting foto yang sudah ada.
export function Penyunting({
  judul,
  foto,
  baru,
  alamat,
  kertas,
  onGanti,
  onTutup,
}) {
  const unggah = useContext(Pengunggah);
  const pakai = async ({ file, suntingan }) => {
    const tampil = {};
    const naikkan = async (f) => {
      const hasil = await unggah("undangan", f);
      tampil[hasil.berkas] = hasil.tampil;
      return hasil.berkas;
    };
    const asli = baru ? await naikkan(baru.file) : (foto.asli?.url ?? foto.url);
    const url = file ? await naikkan(file) : asli;
    onGanti(
      {
        url,
        y: file ? 50 : (foto?.y ?? 30),
        ...(file && { asli: { url: asli }, sunting: suntingan }),
      },
      tampil,
    );
    onTutup();
  };
  return (
    <EditorFoto
      judul={judul}
      sumber={baru?.url ?? alamat(foto.asli?.url ?? foto.url)}
      awal={!baru && foto.asli ? foto.sunting : undefined}
      kertas={kertas}
      onPakai={pakai}
      onTutup={onTutup}
    />
  );
}

// Satu foto beserta penyuntingnya. foto: { url, y, asli, sunting }. Foto
// aslinya ikut disimpan supaya bisa diatur ulang kapan saja.
export default function FotoSunting({
  label,
  ket,
  foto,
  alamat,
  kertas,
  onGanti,
  children,
}) {
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState("");
  // Isinya { url, file } kalau yang disunting foto baru
  const [buka, setBuka] = useState(null);

  const pilihFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setGalat("");
    setProses(true);
    try {
      const { url } = await siapkanFoto(file);
      setBuka({ url, file });
    } catch (g) {
      setGalat(g.message);
    }
    setProses(false);
  };
  return (
    <div className="grid grid-cols-[minmax(0,130px)_minmax(0,1fr)] items-start gap-4 sm:grid-cols-[150px_1fr] sm:gap-5">
      <div
        role="img"
        aria-label={foto ? label : `${label} belum ada`}
        className="grid aspect-3/4 place-items-center rounded-xl border border-garis bg-kabut p-3 text-center text-sm text-redup"
        style={
          foto && {
            background: `url("${alamat(foto.url)}") 50% ${foto.y}% / cover`,
          }
        }
      >
        {!foto && (proses ? "Membuka foto" : "Belum ada foto")}
      </div>
      <div className="min-w-0">
        <p className="font-bold">{label}</p>
        {ket && <p className="mt-0.5 text-sm text-redup">{ket}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {foto && (
            <button
              type="button"
              onClick={() => setBuka({})}
              className={gayaTombol("garis")}
            >
              <Pencil aria-hidden="true" size={17} />
              Edit foto
            </button>
          )}
          <label
            className={`has-focus-visible:outline-3 has-focus-visible:outline-ceri ${gayaTombol(foto ? "teks" : "garis")}`}
          >
            {proses ? "Membuka" : foto ? "Ganti" : "Unggah foto"}
            <input
              type="file"
              accept="image/*"
              disabled={proses}
              className="sr-only"
              onChange={pilihFile}
            />
          </label>
          {foto && (
            <button
              type="button"
              onClick={() => onGanti(null)}
              aria-label={`Hapus ${label}`}
              className={gayaTombol("teks")}
            >
              Hapus
            </button>
          )}
        </div>
        {foto && (
          <label className="mt-3 block text-sm">
            Geser naik turun
            <input
              type="range"
              min={0}
              max={100}
              value={foto.y}
              onChange={(e) => onGanti({ ...foto, y: Number(e.target.value) })}
              className="h-9 w-full max-w-60 accent-ceri"
            />
          </label>
        )}
        <p role="alert" className="mt-2 font-semibold text-ceri empty:hidden">
          {galat}
        </p>
        {children}
      </div>
      {buka && (
        <Penyunting
          judul={label}
          foto={foto}
          baru={buka.file ? buka : undefined}
          alamat={alamat}
          kertas={kertas}
          onGanti={onGanti}
          onTutup={() => setBuka(null)}
        />
      )}
    </div>
  );
}
