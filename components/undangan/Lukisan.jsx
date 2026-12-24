"use client";

import { useState } from "react";
import { LUKISAN } from "@/lib/lukisan";
import Adegan, { asetAdegan } from "./Adegan";
import KanvasLukis from "./KanvasLukis";
import gaya from "./Lukisan.module.css";

const ASET = Object.fromEntries(
  Object.entries(LUKISAN).map(([id, l]) => [id, asetAdegan(l.adegan)]),
);

const RATA = {
  kiri: "items-start text-left",
  tengah: "items-center text-center",
  kanan: "items-end text-right",
};

// letak dari kiri, lebar, lama jatuh, ayunan, putaran
const JATUH = [
  [8, 3.6, 13, 14, 20],
  [22, 2.8, 17, -10, 130],
  [36, 3.2, 15, 12, 250],
  [51, 2.6, 19, -14, 60],
  [66, 3.4, 14, 9, 300],
  [80, 2.9, 18, -12, 170],
  [92, 3.2, 16, -16, 95],
  [14, 2.4, 21, 18, 210],
  [44, 3, 22, 10, 330],
  [58, 2.3, 20, 15, 40],
  [30, 2.6, 24, -9, 280],
  [74, 2.5, 23, 13, 150],
];

function Kelopak({ id, jumlah, langsung }) {
  return JATUH.slice(0, jumlah).map(([kiri, lebar, lama, ayun, putar], i) => (
    <span
      key={i}
      aria-hidden="true"
      className={gaya.kelopak}
      style={{
        left: `${kiri}%`,
        width: `min(${lebar}cqw, 18px)`,
        animationDuration: `${lama}s`,
        // Tanpa pembukaan, kelopaknya sudah berjatuhan sejak awal
        animationDelay: `${langsung ? -((i * 5.3) % 13) : 2.4 + ((i * 5.3) % 13)}s`,
        animationFillMode: "backwards",
        "--ayun": `${ayun}cqw`,
        "--putar": `${putar}deg`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/tema/lukis/kelopak-${id}.webp`} alt="" />
    </span>
  ));
}

function Nama({ teks, i, awalan = 0, pecah }) {
  return (
    <span className={gaya.baris} style={{ "--i": i }}>
      {pecah
        ? [...teks].map((h, n) => (
            <span key={n} className={gaya.abjad} style={{ "--n": n + awalan }}>
              {h}
            </span>
          ))
        : teks}
    </span>
  );
}

// Sampul lukisan. hidup: lukisannya bergerak (demo dan halaman tema), kalau
// tidak dipakai gambar diam yang ringan (katalog). anak: isi tambahan di bawah,
// misalnya tombol buka undangan. langsung: bergerak tanpa pembukaan, tulisannya
// sudah terbaca sejak awal. Dipakai di halaman depan.
export default function Lukisan({
  id,
  a,
  b,
  tanggal,
  foto,
  hidup,
  langsung,
  saatSiap,
  anak,
}) {
  const l = LUKISAN[id];
  const [siap, setSiap] = useState(false);
  // Kalau ada foto, namanya cukup satu baris
  const susun = foto ? "sebaris" : l.susun;
  const panjang = foto
    ? (a.length + b.length + 3) * 1.05
    : Math.max(a.length, b.length + (susun === "rapat" ? 2 : 0));
  const ukuran = Math.min(foto ? 12 : l.maks, l.ruang / (panjang + 1.6));
  const pecah = l.muncul === "huruf" && hidup && !langsung;
  const jalan = hidup && siap;
  const atas = foto ? l.atasFoto : l.atas;

  return (
    <div
      className={`${gaya.layar} ${jalan && !langsung ? `${gaya.hidup} ${gaya[l.muncul]}` : ""}`}
      style={{ background: l.kertas, color: l.tinta }}
    >
      {hidup ? (
        <div className={jalan && !langsung ? gaya.kamera : "absolute inset-0"}>
          <KanvasLukis
            id={id}
            kertas={l.kertas}
            gerak={l.gerak}
            lain={ASET[id]}
            langsung={langsung}
            saatSiap={() => {
              setSiap(true);
              saatSiap?.();
            }}
          />
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/tema/lukis/${id}-kecil.webp`}
          srcSet={`/tema/lukis/${id}-kecil.webp 432w, /tema/lukis/${id}.webp 864w`}
          sizes="(min-width: 1024px) 290px, 46vw"
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 size-full object-cover"
        />
      )}
      {foto && l.pudar && (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `linear-gradient(${l.kertas} 40%, transparent 56%)`,
          }}
        />
      )}
      {jalan && l.kelopak && (
        <Kelopak id={id} jumlah={l.kelopak} langsung={langsung} />
      )}
      {(!hidup || siap) && (
        <Adegan isi={l.adegan} jalan={jalan} langsung={langsung} />
      )}
      <div
        className={`${gaya.isi} ${RATA[l.rata]} ${hidup && !siap ? "opacity-0" : ""}`}
        style={{ top: `${atas}%` }}
      >
        {foto && (
          <div
            className={`${gaya.foto} ${gaya.baris}`}
            style={{
              backgroundImage: `url("${foto.url}")`,
              backgroundPosition: foto.posisi,
            }}
          />
        )}
        <p
          className={`${gaya.kecil} ${gaya.baris}`}
          style={{ color: l.lembut }}
        >
          The wedding of
        </p>
        <p
          className={`${gaya.nama} ${susun === "serong" ? gaya.serong : RATA[l.rata]} ${l.miring ? "italic" : ""}`}
          style={{
            fontFamily: l.huruf,
            fontSize: `min(${ukuran.toFixed(1)}cqw, ${(ukuran * 0.62).toFixed(1)}cqh)`,
          }}
        >
          {susun !== "sebaris" && <Nama teks={a} i={1} pecah={pecah} />}
          {susun === "sebaris" ? (
            <Nama teks={`${a} & ${b}`} i={1} pecah={pecah} />
          ) : susun === "bertingkat" ? (
            <>
              <span
                className={`${gaya.dan} ${gaya.baris}`}
                style={{ "--i": 2 }}
              >
                &amp;
              </span>
              <Nama teks={b} i={3} pecah={pecah} awalan={a.length + 1} />
            </>
          ) : (
            <Nama teks={`& ${b}`} i={2} pecah={pecah} awalan={a.length + 1} />
          )}
        </p>
        <p
          className={`${gaya.tanggal} ${gaya.baris}`}
          style={{ "--i": 4, color: l.lembut }}
        >
          {tanggal}
        </p>
      </div>
      {anak}
    </div>
  );
}
