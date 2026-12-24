"use client";

import { useEffect, useState } from "react";
import { BAYANG, GELAP, LEBAR, isiTulisan, letakFoto } from "@/lib/susunan";
import { FOTO_TAMU, FOTO_TEGAK } from "@/lib/tema";
import { uraiTanggal } from "@/lib/tanggal";
import Stiker from "./Stiker";

const LUBANG_FILM =
  "absolute inset-y-0 w-3.5 bg-[repeating-linear-gradient(180deg,transparent_0_9px,#fff_9px_21px,transparent_21px_28px)]";

// Ukurannya mengikuti lebar kotaknya, jadi sebanding di HP maupun laptop
const cq = (n) => `${(n / LEBAR) * 100}cqi`;

// Foto contoh yang bertumpuk. Yang aktif muncul pelan di atas yang sebelumnya.
function FotoHidup({ awal, urut, jeda, semua = FOTO_TAMU }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const detak = setInterval(() => setN((x) => x + 1), 3600);
    return () => clearInterval(detak);
  }, []);
  const total = semua.length;
  const aktif = (awal + n) % total;
  const tadi = (aktif + total - 1) % total;
  return semua.map((f, i) => (
    <span
      key={i}
      className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
      style={{
        background: f.gambar,
        opacity: i === aktif || i === tadi ? 1 : 0,
        zIndex: i === aktif ? 2 : i === tadi ? 1 : 0,
        transitionDuration: i === aktif ? "1000ms" : "0ms",
        transitionDelay: `${urut * jeda}ms`,
      }}
    />
  ));
}

const REDUP = `linear-gradient(180deg, ${GELAP.map(([letak, kuat]) => `rgb(18 12 10 / ${kuat}) ${letak * 100}%`).join(", ")})`;

const GESER = { left: "", right: "-translate-x-full" };

// Bingkai bergambar: kertas, foto, hiasan di atas foto, lalu tulisan
function StripTetap({ bingkai, pasangan, jepretan, kecil, hidup, isi }) {
  const { tetap } = bingkai;
  const semua = tetap.tegak ? FOTO_TEGAK : FOTO_TAMU;
  const alamat = (nilai) =>
    kecil ? nilai.replace("/bingkai/", "/bingkai/kecil/") : nilai;
  const tulisan = isiTulisan(bingkai, {
    judul: `${pasangan.wanita} & ${pasangan.pria}`,
    tanggal: uraiTanggal(pasangan.tanggal).pendek,
  });
  return (
    <div className="@container">
      <div
        className="relative overflow-hidden"
        style={{
          aspectRatio: `${LEBAR} / ${tetap.tinggi}`,
          background: alamat(bingkai.kertas),
          color: bingkai.tinta,
        }}
      >
        {letakFoto(tetap).map(({ x, y, l, t, putar, dari }, i) => {
          // Foto contohnya 4:3, dibesarkan sampai menutup kotak yang bentuknya lain
          const lebar = tetap.tegak ? l : Math.max(l, (t * 4) / 3);
          const awal = (tetap.contoh ?? 0) + (dari ?? i) + jepretan;
          const foto = semua[awal % semua.length];
          return (
            <div
              key={i}
              role="img"
              aria-label={foto.alt}
              className="absolute overflow-hidden"
              style={{
                left: cq(x),
                top: cq(y),
                width: cq(l),
                height: cq(t),
                rotate: putar && `${putar}deg`,
                filter: tetap.abu && "grayscale(1) contrast(1.1)",
                borderRadius: cq(tetap.sudut),
                boxShadow:
                  tetap.garis &&
                  `0 0 0 ${cq(tetap.garis.tebal)} ${tetap.garis.warna}`,
              }}
            >
              {isi ? (
                isi(dari ?? i)
              ) : (
                <div
                  className={`absolute top-1/2 left-1/2 -translate-1/2 ${tetap.tegak ? "h-full" : "aspect-4/3"}`}
                  style={{ width: cq(lebar), background: foto.gambar }}
                >
                  {hidup && (
                    <FotoHidup awal={awal} semua={semua} urut={i} jeda={160} />
                  )}
                </div>
              )}
            </div>
          );
        })}
        {tetap.redup && (
          <div
            className="absolute inset-x-0 bottom-0"
            style={{ top: cq(tetap.redup), background: REDUP }}
          />
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={alamat(bingkai.hiasan)}
          alt=""
          loading={kecil ? "lazy" : undefined}
          className="absolute inset-0 size-full max-w-none"
        />
        {tulisan.map((t, i) => (
          <p
            key={i}
            className={`absolute -translate-y-1/2 leading-none whitespace-nowrap ${GESER[t.rata] ?? "-translate-x-1/2"}`}
            style={{
              left: cq(t.x),
              top: cq(t.y),
              fontFamily: t.keluarga,
              fontSize: cq(t.ukuran),
              fontWeight: t.tebal,
              rotate: t.putar && `${t.putar}deg`,
              fontStyle: t.huruf === "bodoni" ? "italic" : undefined,
              color: t.warna,
              textShadow: tetap.redup && `0 ${cq(1)} ${cq(6)} ${BAYANG}`,
            }}
          >
            {t.isi}
          </p>
        ))}
      </div>
    </div>
  );
}

// Strip foto RekaBooth, dipakai di halaman depan dan di halaman admin
// kecil: pakai gambar ringan, untuk contoh yang tampil banyak sekaligus
// hidup: fotonya berganti sendiri dengan halus
// isi: fungsi yang mengisi kotak foto ke-i, misalnya dengan gambar kamera
export default function StripBooth({
  bingkai,
  pasangan,
  jepretan,
  kecil,
  hidup,
  isi,
}) {
  if (bingkai.tetap)
    return (
      <StripTetap
        bingkai={bingkai}
        pasangan={pasangan}
        jepretan={jepretan}
        kecil={kecil}
        hidup={hidup}
        isi={isi}
      />
    );
  const [nama, tanggal] = isiTulisan(bingkai, {
    judul: `${pasangan.wanita} & ${pasangan.pria}`,
    tanggal: uraiTanggal(pasangan.tanggal).pendek,
  }).map((t) => t.isi);
  const alas = { background: bingkai.alasNama };
  return (
    <div
      className={`relative pt-5 pb-6.5 ${bingkai.berlubang ? "px-8" : "px-5"}`}
      style={{ background: bingkai.kertas, color: bingkai.tinta }}
    >
      {bingkai.berlubang && (
        <>
          <div aria-hidden="true" className={`${LUBANG_FILM} left-2`} />
          <div aria-hidden="true" className={`${LUBANG_FILM} right-2`} />
        </>
      )}
      <div className="flex flex-col gap-3.5">
        {[0, 1, 2].map((i) => {
          const foto = FOTO_TAMU[(i + jepretan) % FOTO_TAMU.length];
          return (
            <div key={i} className="relative">
              <div
                role="img"
                aria-label={foto.alt}
                className="relative isolate aspect-4/3 overflow-hidden"
                style={{
                  background: foto.gambar,
                  borderRadius: bingkai.sudut,
                  filter: bingkai.filter,
                }}
              >
                {hidup && <FotoHidup awal={i + jepretan} urut={i} jeda={160} />}
                {isi?.(i)}
              </div>
              <Stiker
                jenis={bingkai.desain}
                className={`absolute -bottom-4 size-16.5 ${
                  i % 2 ? "-left-3.5 -rotate-12" : "-right-3.5 rotate-12"
                }`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-6.5 text-center">
        <p
          className="mx-auto w-fit px-3.5 py-1 leading-[1.2]"
          style={{
            ...alas,
            fontFamily: bingkai.font,
            fontSize: Math.min(bingkai.ukuran, 480 / (nama.length || 1)),
          }}
        >
          {nama}
        </p>
        <p
          className="mx-auto mt-1 w-fit px-2.5 text-[15px] font-bold"
          style={alas}
        >
          {tanggal}
        </p>
      </div>
    </div>
  );
}
