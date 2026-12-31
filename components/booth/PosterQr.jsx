"use client";

import { ArrowLeft, Download, House, Printer, QrCode } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import Stiker from "@/components/landing/Stiker";
import { FOKUS, TAUTAN } from "@/components/landing/gaya";
import { gambarPoster, gambarQr } from "@/lib/poster";
import { uraiTanggal } from "@/lib/tanggal";
import {
  LEBAR_MAKS,
  LEBAR_MIN,
  UKURAN_QR,
  jarakScan,
  lebarQr,
  tinggiQr,
  tulisUkuran,
} from "@/lib/ukuranQr";

const PRODUK = {
  booth: [
    "RekaBooth",
    "Cetak dan pasang di dekat pelaminan atau meja tamu. Tamu cukup scan pakai kamera HP, lalu RekaBooth langsung terbuka.",
    "Kodenya tetap sama walaupun alamat undangan atau templatenya kamu ganti.",
  ],
  galeri: [
    "GaleryManten",
    "Cetak dan pasang di meja tamu, meja makan, atau dekat pelaminan. Tamu scan, pilih foto, lalu fotonya masuk ke Google Drive kamu.",
    "Kodenya tetap sama walaupun alamat undangannya kamu ganti.",
  ],
};

const terang = (warna) =>
  [1, 3, 5].reduce((n, i) => n + parseInt(warna.slice(i, i + 2), 16), 0) > 380;

function unduh(blob, nama) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nama;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

export default function PosterQr({
  jenis = "booth",
  awal = "A5",
  desain,
  wanita,
  pria,
  tanggal,
  tautan,
  slug,
  siap,
  kembali,
}) {
  const bahanRef = useRef(null);
  const [poster, setPoster] = useState(null);
  const [kertas, setKertas] = useState(awal);
  const [galat, setGalat] = useState("");
  const nama = `${wanita} & ${pria}`;
  const [produk, ket, tetap] = PRODUK[jenis];
  const lebar = lebarQr(kertas);
  const sendiri = !UKURAN_QR[kertas];

  useEffect(() => {
    let batal = false;
    let url;
    const svg = bahanRef.current.querySelector("svg");
    const huruf = (q) =>
      getComputedStyle(bahanRef.current.querySelector(q)).fontFamily;
    gambarPoster({
      jenis,
      tautan,
      latar: desain.latar,
      // Tinta putih atau emas dipakai di bingkai gelap, tidak terbaca di poster
      tinta: terang(desain.tinta) ? "#1F1B1D" : desain.tinta,
      nama,
      tanggal: uraiTanggal(tanggal).pendek,
      huruf: { nama: huruf("[data-judul]"), isi: huruf("[data-isi]") },
      stiker:
        svg &&
        `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`,
    })
      .then((blob) => {
        if (batal) return;
        url = URL.createObjectURL(blob);
        setPoster({ blob, url });
      })
      .catch((e) => !batal && setGalat(e.message));
    return () => {
      batal = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [jenis, desain, nama, tanggal, tautan]);

  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-5 py-6 md:grid-cols-[1fr_1.1fr] md:py-12 print:block print:max-w-none print:p-0">
      <style>{`@page{size:${lebar}cm ${tinggiQr(lebar)}cm;margin:0}@media print{html,body{background:#fff;margin:0}}`}</style>
      <div
        ref={bahanRef}
        aria-hidden="true"
        className="fixed -left-[999px] print:hidden"
      >
        {desain.desain && <Stiker jenis={desain.desain} className="size-16" />}
        <span data-judul style={{ fontFamily: desain.font }}>
          a
        </span>
        <span data-isi>a</span>
      </div>
      <div className="print:hidden">
        <div className="mb-4 flex flex-wrap gap-2">
          {/* Poster contoh dibuka dari halaman depan */}
          {kembali.startsWith("/#") && (
            <Link href="/" className={`${TAUTAN} ${FOKUS}`}>
              <House aria-hidden="true" size={18} />
              Home
            </Link>
          )}
          <Link href={kembali} className={`${TAUTAN} ${FOKUS}`}>
            <ArrowLeft aria-hidden="true" size={20} />
            Kembali
          </Link>
        </div>
        <h1 className="text-[32px] leading-tight font-bold tracking-[-0.03em] md:text-4xl">
          Kode QR untuk hari H
        </h1>
        <p className="mt-3 max-w-[48ch] text-redup">{ket}</p>
        {!siap && (
          <p className="mt-4 rounded-2xl bg-kuning-muda px-4 py-3 text-kuning-tua">
            {produk} belum menerima foto. Kodenya sudah boleh dicetak, tapi baru
            bisa dipakai setelah semua langkahnya beres.
          </p>
        )}
        <div className="mt-6 max-w-sm">
          <Kolom label="Mau dipasang di mana?">
            <select
              value={kertas}
              onChange={(e) => setKertas(e.target.value)}
              className={KOLOM}
            >
              {Object.entries(UKURAN_QR).map(([id, u]) => (
                <option key={id} value={id}>
                  {u.nama}, {tulisUkuran(id)}
                </option>
              ))}
              <option value={sendiri ? kertas : "c30"}>Ukuran sendiri</option>
            </select>
          </Kolom>
          {sendiri && (
            <label className="mt-4 grid gap-1">
              <span className="flex justify-between gap-4 font-semibold">
                Lebar
                <span className="tabular-nums">{tulisUkuran(kertas)}</span>
              </span>
              <input
                type="range"
                min={LEBAR_MIN}
                max={LEBAR_MAKS}
                value={lebar}
                onChange={(e) => setKertas(`c${e.target.value}`)}
                className={`h-11 w-full cursor-pointer accent-ceri ${FOKUS}`}
              />
            </label>
          )}
          <p className="mt-2 text-sm text-redup">
            Enak discan dari jarak sekitar {jarakScan(kertas)}.
          </p>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!poster}
            onClick={() => window.print()}
            className={`gap-2 ${gayaTombol("utama")}`}
          >
            <Printer aria-hidden="true" size={19} />
            Cetak
          </button>
          <button
            type="button"
            disabled={!poster}
            onClick={() => unduh(poster.blob, `${produk} ${slug}.png`)}
            className={`gap-2 ${gayaTombol("garis")}`}
          >
            <Download aria-hidden="true" size={19} />
            Unduh poster
          </button>
          <button
            type="button"
            onClick={async () =>
              unduh(await gambarQr(tautan), `QR ${slug}.png`)
            }
            className={`gap-2 ${gayaTombol("garis")}`}
          >
            <QrCode aria-hidden="true" size={19} />
            Kode QR saja
          </button>
        </div>
        <p role="alert" className="mt-4 font-semibold text-ceri empty:hidden">
          {galat}
        </p>
        <p className="mt-6 max-w-[48ch] text-sm text-redup">
          Coba scan dulu dari layar sebelum mencetak banyak. {tetap}
        </p>
      </div>
      {poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={poster.url}
          alt={`Poster kode QR ${produk} ${nama}`}
          className="w-full rounded-2xl print:h-screen print:w-screen print:rounded-none print:object-contain"
        />
      ) : (
        <div
          role="status"
          className="grid aspect-[1748/2480] place-items-center rounded-2xl bg-kabut font-semibold print:hidden"
        >
          Menyiapkan poster
        </div>
      )}
    </main>
  );
}
