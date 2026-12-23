"use client";

import { Send } from "lucide-react";
import { useState } from "react";
import { Jendela } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";

// Antrean dibekukan saat dibuka. Tiap tekan tombol membuka WhatsApp untuk satu
// tamu, lalu tamu berikutnya langsung siap. WhatsApp memang mengharuskan
// pengirimnya sendiri yang menekan tombol kirim.
export default function KirimBerurutan({
  antrean,
  pesanUntuk,
  onKirim,
  onTutup,
}) {
  const [daftar] = useState(antrean);
  const [ke, setKe] = useState(0);
  const [terkirim, setTerkirim] = useState(0);
  const t = daftar[ke];
  return (
    <Jendela
      judul={t ? `Tamu ${ke + 1} dari ${daftar.length}` : "Selesai"}
      onTutup={onTutup}
    >
      <div
        role="progressbar"
        aria-label="Kemajuan"
        aria-valuemin={0}
        aria-valuemax={daftar.length}
        aria-valuenow={ke}
        className="mb-5 h-2 overflow-hidden rounded-full bg-kabut"
      >
        <div
          className="h-full rounded-full bg-[#1F7A43] transition-[width]"
          style={{ width: `${(ke / daftar.length) * 100}%` }}
        />
      </div>
      {t ? (
        <>
          <p className="text-3xl leading-tight font-bold tracking-[-0.03em] wrap-anywhere">
            {t.nama}
          </p>
          <p className="mt-1 text-redup tabular-nums">{t.nomor}</p>
          <p className="my-5 max-h-44 overflow-y-auto rounded-xl rounded-tl-none bg-[#E1F3DA] p-4 text-[15px] whitespace-pre-line wrap-anywhere">
            {pesanUntuk(t)}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onKirim(t);
                setKe(ke + 1);
                setTerkirim((n) => n + 1);
              }}
              className={`gap-2 max-sm:w-full bg-[#1F7A43]! hover:bg-[#175C32]! ${gayaTombol("utama")}`}
            >
              <Send aria-hidden="true" size={19} />
              Buka WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setKe(ke + 1)}
              className={gayaTombol("teks")}
            >
              Lewati
            </button>
          </div>
          <p className="mt-5 text-sm text-redup">
            Di WhatsApp tinggal tekan kirim, lalu kembali ke sini untuk tamu
            berikutnya. Kirim pelan-pelan dan mulai dari orang yang menyimpan
            nomormu, supaya tidak dianggap spam oleh WhatsApp.
          </p>
        </>
      ) : (
        <>
          <p className="text-lg">
            {terkirim} tamu dibukakan WhatsApp-nya, {daftar.length - terkirim}{" "}
            dilewati.
          </p>
          <button
            type="button"
            onClick={onTutup}
            className={`mt-5 ${gayaTombol("utama")}`}
          >
            Selesai
          </button>
        </>
      )}
    </Jendela>
  );
}
