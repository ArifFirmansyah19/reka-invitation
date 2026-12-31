"use client";

import { Download, FileDown, QrCode } from "lucide-react";
import { useState } from "react";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { buatPdfPoster } from "@/lib/pdfPoster";
import { gambarQr } from "@/lib/poster";
import { UKURAN_QR, lebarQr, tinggiQr, tulisUkuran } from "@/lib/ukuranQr";
import { simpanBerkas } from "@/lib/unduh";

// Daftar poster per ukuran, diunduh satu per satu atau semuanya dalam satu PDF.
// poster: Blob gambarnya. kertas: ukuran yang sedang dilihat dan dicetak.
export default function UnduhanQr({
  poster,
  tautan,
  produk,
  slug,
  kertas,
  onPilih,
}) {
  const [sibuk, setSibuk] = useState("");
  const [galat, setGalat] = useState("");
  const sendiri = UKURAN_QR[kertas] ? "c30" : kertas;
  const daftar = [
    ...Object.entries(UKURAN_QR).map(([id, u]) => [id, u.nama]),
    [sendiri, "Ukuran sendiri"],
  ];
  const halaman = (id) => ({
    gambar: poster,
    lebar: lebarQr(id),
    tinggi: tinggiQr(lebarQr(id)),
  });
  const kerjakan = (tanda, kerja) => async () => {
    setSibuk(tanda);
    setGalat("");
    try {
      await kerja();
    } catch {
      setGalat("Belum bisa diunduh. Coba sekali lagi.");
    }
    setSibuk("");
  };
  const unduhSatu = (id, nama) =>
    kerjakan(id, async () =>
      simpanBerkas(
        await buatPdfPoster([halaman(id)]),
        `QR ${produk} ${nama} ${slug}.pdf`,
      ),
    );
  const unduhQr = kerjakan("qr", async () =>
    simpanBerkas(await gambarQr(tautan), `QR ${produk} ${slug}.png`),
  );
  // Ukuran sendiri hanya ikut kalau memang sedang dipilih
  const unduhSemua = kerjakan("semua", async () => {
    const ids = [
      ...Object.keys(UKURAN_QR),
      ...(UKURAN_QR[kertas] ? [] : [kertas]),
    ];
    const qr = await gambarQr(tautan);
    await simpanBerkas(
      await buatPdfPoster([
        ...ids.map(halaman),
        { gambar: qr, lebar: 10, tinggi: 10 },
      ]),
      `Semua QR ${produk} ${slug}.pdf`,
    );
  });
  const mati = !poster || Boolean(sibuk);
  return (
    <>
      <fieldset>
        <legend className="mb-2 font-semibold">Mau dipasang di mana?</legend>
        <ul className="grid gap-2">
          {daftar.map(([id, nama]) => (
            <li
              key={nama}
              className={`flex items-center gap-1 rounded-xl border-[1.5px] pr-1.5 transition-colors has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-ceri ${kertas === id ? "border-ceri bg-ceri-muda" : "border-garis bg-white"}`}
            >
              <label className="flex min-h-15 min-w-0 flex-1 cursor-pointer flex-col justify-center py-1.5 pl-4 leading-snug">
                <input
                  type="radio"
                  name="ukuran"
                  checked={kertas === id}
                  onChange={() => onPilih(id)}
                  className="sr-only"
                />
                <span className="font-bold">{nama}</span>
                <span className="text-sm text-redup">{tulisUkuran(id)}</span>
              </label>
              <button
                type="button"
                disabled={mati}
                onClick={unduhSatu(id, nama)}
                aria-label={`Unduh poster ${nama}`}
                title="Unduh"
                className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-lg text-ceri hover:bg-white disabled:opacity-45 ${FOKUS}`}
              >
                <Download
                  aria-hidden="true"
                  size={21}
                  className={sibuk === id ? "animate-pulse" : ""}
                />
              </button>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="mt-4 grid gap-2.5">
        <button
          type="button"
          disabled={mati}
          onClick={unduhSemua}
          className={gayaTombol("utama")}
        >
          <FileDown aria-hidden="true" size={20} />
          {sibuk === "semua" ? "Menyiapkan" : "Unduh semua sekaligus"}
        </button>
        <button
          type="button"
          disabled={mati}
          onClick={unduhQr}
          className={gayaTombol("garis")}
        >
          <QrCode aria-hidden="true" size={19} />
          Kode QR-nya saja
        </button>
      </div>
      <p role="alert" className="mt-3 font-semibold text-ceri empty:hidden">
        {galat}
      </p>
    </>
  );
}
