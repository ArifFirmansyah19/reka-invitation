"use client";

import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FOKUS, FOKUS_TERANG } from "@/components/landing/gaya";
import { LAMA_MAKS, mulaiRekam } from "@/lib/rekam";
import { ISIAN, JARAK, Judul, TOMBOL } from "./Bagian";

const GALAT = {
  tidak_ada: "Pesan suara di undangan ini sudah ditutup.",
  sibuk: "Sedang banyak yang mengirim. Coba lagi sebentar.",
  batas: "Pesan suaranya sudah penuh.",
  putus: "Tempat menyimpannya sedang terputus. Kabari pengantinnya, ya.",
  penuh: "Google Drive pengantinnya penuh. Kabari mereka, ya.",
};
const BATANG = 28;
const waktu = (d) => `${Math.floor(d / 60)}.${String(d % 60).padStart(2, "0")}`;

// Tamu merekam ucapan paling lama satu menit. Tanpa alamat berarti demo, jadi
// rekamannya bisa didengar tapi tidak dikirim ke mana pun.
export default function TitipSuara({ tema, data, tamu, slug, alamat, onJeda }) {
  const [tahap, setTahap] = useState("awal");
  const [detik, setDetik] = useState(0);
  const [hasil, setHasil] = useState(null);
  const [kabar, setKabar] = useState("");
  const perekam = useRef(null);
  const batang = useRef(null);
  const url = useRef("");
  const pasangan = `${data.wanita.panggilan} dan ${data.pria.panggilan}`;

  const buangUrl = () => {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
  };
  useEffect(
    () => () => {
      perekam.current?.batal();
      buangUrl();
    },
    [],
  );

  const selesai = async () => {
    const r = perekam.current;
    if (!r) return;
    perekam.current = null;
    setTahap("olah");
    try {
      const rekaman = await r.selesai();
      buangUrl();
      url.current = URL.createObjectURL(rekaman.berkas);
      setHasil({ ...rekaman, url: url.current });
      setTahap("dengar");
    } catch (galat) {
      setKabar(
        galat instanceof DOMException
          ? "Rekamannya belum bisa dibaca. Coba sekali lagi."
          : galat.message,
      );
      setTahap("awal");
      onJeda(false);
    }
  };

  // Batang suara digambar langsung ke elemennya, supaya halaman tidak digambar
  // ulang puluhan kali tiap detik.
  useEffect(() => {
    if (tahap !== "rekam") return;
    const mulai = performance.now();
    const tinggi = Array(BATANG).fill(0);
    const jeda = setInterval(() => {
      const r = perekam.current;
      if (!r) return;
      tinggi.push(r.keras());
      tinggi.shift();
      [...(batang.current?.children ?? [])].forEach((el, i) => {
        el.style.transform = `scaleY(${Math.max(0.06, tinggi[i])})`;
      });
      const lewat = (performance.now() - mulai) / 1000;
      setDetik(Math.min(LAMA_MAKS, Math.floor(lewat)));
      if (lewat >= LAMA_MAKS) selesai();
    }, 90);
    return () => clearInterval(jeda);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tahap]);

  const rekam = async () => {
    setKabar("");
    setDetik(0);
    setTahap("izin");
    onJeda(true);
    try {
      perekam.current = await mulaiRekam();
      setTahap("rekam");
    } catch (galat) {
      setKabar(galat.message);
      setTahap("awal");
      onJeda(false);
    }
  };

  const kirim = async (e) => {
    e.preventDefault();
    const nama = String(new FormData(e.currentTarget).get("nama")).trim();
    if (!nama) return;
    if (!alamat) {
      setTahap("terkirim");
      setKabar(`Kalau ini undangan asli, suaramu sudah sampai ke ${pasangan}.`);
      onJeda(false);
      return;
    }
    setTahap("kirim");
    setKabar("");
    const jawab = await fetch(
      `${alamat}?${new URLSearchParams({ slug, nama, jenis: "suara" })}`,
      {
        method: "POST",
        headers: { "Content-Type": "audio/wav" },
        body: hasil.berkas,
      },
    )
      .then((res) => res.json())
      .catch(() => ({}));
    if (jawab.kode !== "ok") {
      setKabar(
        GALAT[jawab.kode] ?? "Belum terkirim. Cek internet, lalu coba lagi.",
      );
      return setTahap("dengar");
    }
    setTahap("terkirim");
    setKabar(`Terima kasih ${nama}. Suaramu sudah sampai ke ${pasangan}.`);
    onJeda(false);
  };

  const merekam = tahap === "rekam";
  const adaHasil = tahap === "dengar" || tahap === "kirim";
  return (
    <section className={JARAK}>
      <Judul tema={tema}>Titip suara</Judul>
      <p className="mt-3 max-w-[34ch]">
        Rekam ucapan atau doamu, paling lama satu menit. Suaranya langsung
        sampai ke {pasangan}.
      </p>

      {!adaHasil && tahap !== "terkirim" && (
        <div className="mt-6 flex items-center gap-4">
          <button
            type="button"
            disabled={tahap === "izin" || tahap === "olah"}
            onClick={merekam ? selesai : rekam}
            aria-label={merekam ? "Selesai merekam" : "Mulai merekam"}
            className={`grid size-19 shrink-0 cursor-pointer place-items-center rounded-full active:scale-95 disabled:opacity-60 ${FOKUS_TERANG}`}
            style={{ backgroundColor: tema.aksen, color: tema.gelap }}
          >
            {merekam ? (
              <Square aria-hidden="true" size={26} fill="currentColor" />
            ) : (
              <Mic aria-hidden="true" size={30} />
            )}
          </button>
          {merekam ? (
            <div className="min-w-0 flex-1">
              <div
                ref={batang}
                aria-hidden="true"
                className="flex h-11 items-center gap-[3px]"
                style={{ color: tema.aksen }}
              >
                {Array.from({ length: BATANG }, (_, i) => (
                  <span
                    key={i}
                    className="h-full flex-1 rounded-full bg-current"
                    style={{ transform: "scaleY(0.06)" }}
                  />
                ))}
              </div>
              <p className="font-semibold tabular-nums">
                {waktu(detik)} dari {waktu(LAMA_MAKS)}
              </p>
            </div>
          ) : (
            <p className="text-lg font-semibold">
              {tahap === "izin"
                ? "Izinkan mikrofonnya dulu"
                : tahap === "olah"
                  ? "Menyiapkan rekaman"
                  : "Tekan untuk merekam"}
            </p>
          )}
        </div>
      )}

      {adaHasil && (
        <form onSubmit={kirim} className="mt-6 flex flex-col gap-4">
          <audio
            controls
            src={hasil.url}
            aria-label="Dengarkan rekamanmu"
            className="w-full"
          />
          <label className="flex flex-col gap-1.5 font-semibold">
            Nama
            <input
              name="nama"
              required
              maxLength={60}
              autoComplete="name"
              defaultValue={tamu === "Tamu undangan" ? "" : tamu}
              className={`${ISIAN} font-normal ${FOKUS}`}
            />
          </label>
          <div className="flex gap-2.5">
            <button
              type="submit"
              disabled={tahap === "kirim"}
              className={`min-h-13 flex-1 cursor-pointer rounded text-lg font-bold disabled:opacity-60 ${FOKUS_TERANG}`}
              style={{ backgroundColor: tema.aksen, color: tema.gelap }}
            >
              {tahap === "kirim" ? "Mengirim" : "Kirim suara"}
            </button>
            <button
              type="button"
              disabled={tahap === "kirim"}
              onClick={rekam}
              className={`min-h-13 ${TOMBOL}`}
            >
              Rekam ulang
            </button>
          </div>
        </form>
      )}

      <p role="status" className="mt-4 font-semibold empty:hidden">
        {kabar}
      </p>
      {tahap === "terkirim" && (
        <button
          type="button"
          onClick={() => {
            setTahap("awal");
            setKabar("");
          }}
          className={`mt-4 ${TOMBOL}`}
        >
          Rekam lagi
        </button>
      )}
      {!alamat && (
        <p className="mt-4 text-[15px]">
          Ini demo, jadi rekamanmu tidak dikirim ke mana pun.
        </p>
      )}
    </section>
  );
}
