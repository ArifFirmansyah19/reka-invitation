"use client";

import { Download, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { UKURAN } from "@/lib/feed";
import { gayaTombol } from "../gaya";

const hurufDari = (el) => {
  const gaya = getComputedStyle(el);
  const ambil = (nama, cadangan) =>
    gaya.getPropertyValue(nama).trim() || cadangan;
  return {
    isi: ambil("--font-jakarta", "sans-serif"),
    tangan: ambil("--font-pinyon", "cursive"),
    serif: ambil("--font-gilda", "serif"),
  };
};

// Menampilkan gambar yang dibuat lib/feed.js. gambar: fungsinya, data: bahannya.
// malas: baru digambar saat hampir terlihat, dengan ukuran kecil supaya ringan.
export default function Kanvas({ gambar, data, label, malas, onJadi, kelas }) {
  const ref = useRef(null);
  const [terlihat, setTerlihat] = useState(!malas);
  const [galat, setGalat] = useState(false);
  const { l, t } = UKURAN[data.ukuran];
  const bahan = JSON.stringify(data);

  useEffect(() => {
    if (terlihat) return;
    const pantau = new IntersectionObserver(
      ([e]) => e.isIntersecting && setTerlihat(true),
      { rootMargin: "300px" },
    );
    pantau.observe(ref.current);
    return () => pantau.disconnect();
  }, [terlihat]);

  useEffect(() => {
    if (!terlihat) return;
    let batal = false;
    gambar(JSON.parse(bahan), hurufDari(ref.current))
      .then((hasil) => {
        if (batal || !ref.current) return;
        const el = ref.current;
        const skala = malas ? 0.5 : 1;
        el.width = hasil.width * skala;
        el.height = hasil.height * skala;
        const ctx = el.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(hasil, 0, 0, el.width, el.height);
        setGalat(false);
        onJadi?.(hasil);
      })
      .catch(() => {
        if (batal) return;
        setGalat(true);
        onJadi?.(null);
      });
    return () => {
      batal = true;
    };
  }, [terlihat, gambar, bahan, malas, onJadi]);

  return (
    <div className={`relative overflow-hidden bg-kabut ${kelas ?? ""}`}>
      <canvas
        ref={ref}
        role="img"
        aria-label={label}
        className="block w-full"
        style={{ aspectRatio: `${l}/${t}` }}
      />
      {galat && (
        <p
          role="alert"
          className="absolute inset-0 grid place-items-center bg-kabut p-4 text-center text-sm font-semibold"
        >
          Fotonya belum bisa dibuka. Muat ulang halaman ini.
        </p>
      )}
    </div>
  );
}

const keBerkas = (kanvas, nama) =>
  new Promise((selesai, gagal) =>
    kanvas.toBlob(
      (b) =>
        b
          ? selesai(new File([b], nama, { type: "image/jpeg" }))
          : gagal(new Error("Gambar belum jadi")),
      "image/jpeg",
      0.93,
    ),
  );

const bisaBagikan = () =>
  Boolean(
    navigator.canShare?.({
      files: [new File(["a"], "a.jpg", { type: "image/jpeg" })],
    }),
  );

// Bagikan membuka daftar aplikasi HP, jadi bisa langsung ke Instagram
export function TombolHasil({ kanvas, nama, terkunci }) {
  const [galat, setGalat] = useState("");
  const [bagikan, setBagikan] = useState(false);
  const mati = !kanvas || terkunci;
  const jalankan = async (cara) => {
    setGalat("");
    try {
      const file = await keBerkas(kanvas, nama);
      if (cara === "bagikan") return await navigator.share({ files: [file] });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = nama;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    } catch (e) {
      // Batal memilih aplikasi bukan kesalahan
      if (e.name !== "AbortError") setGalat("Belum berhasil. Coba lagi.");
    }
  };
  return (
    <div
      ref={(el) => {
        if (el) setBagikan(bisaBagikan());
      }}
      className="flex flex-wrap items-center gap-3"
    >
      <button
        type="button"
        disabled={mati}
        onClick={() => jalankan("unduh")}
        className={`gap-2 max-sm:flex-1 ${gayaTombol("utama")}`}
      >
        <Download aria-hidden="true" size={19} />
        Unduh
      </button>
      {bagikan && (
        <button
          type="button"
          disabled={mati}
          onClick={() => jalankan("bagikan")}
          className={`gap-2 max-sm:flex-1 ${gayaTombol("garis")}`}
        >
          <Share2 aria-hidden="true" size={19} />
          Bagikan
        </button>
      )}
      <p role="alert" className="font-semibold text-ceri empty:hidden">
        {galat}
      </p>
    </div>
  );
}
