"use client";

import { useEffect, useState } from "react";
import { PENUH } from "@/lib/penuh";
import { TOKOH_AWAL } from "@/lib/tokoh";
import Adegan from "./Adegan";
import KacaEmbun from "./KacaEmbun";
import PasanganJalan from "./PasanganJalan";
import gaya from "./SampulPenuh.module.css";

// Pembukaannya baru jalan setelah gambarnya termuat, paling lama 4 detik
function useSiap(gambar, hidup) {
  const [siap, setSiap] = useState(false);
  useEffect(() => {
    if (!hidup) return;
    let mati = false;
    const muat = gambar.map((alamat) => {
      const g = new Image();
      g.src = alamat;
      return g.decode().catch(() => {});
    });
    Promise.race([
      Promise.all(muat),
      new Promise((r) => setTimeout(r, 4000)),
    ]).then(() => !mati && setSiap(true));
    return () => {
      mati = true;
    };
  }, [gambar, hidup]);
  return siap;
}

// langsung: bergerak tanpa pembukaan, tulisannya sudah terbaca sejak awal
const kelasGerak = (hidup, siap, langsung) =>
  !hidup
    ? ""
    : !siap
      ? gaya.tunggu
      : `${gaya.jalan} ${langsung ? gaya.langsung : ""}`;

function useKabar(siap, saatSiap) {
  useEffect(() => {
    if (siap) saatSiap?.();
  }, [siap, saatSiap]);
}

const ukur = (maks, ruang, huruf) => {
  const u = Math.min(maks, ruang / huruf);
  return `min(${u.toFixed(1)}cqw, ${(u * 0.6).toFixed(1)}cqh)`;
};

// letak dari kiri, dari bawah, lebar, jeda
const GENANGAN = [
  [6, 5, 15, 0],
  [30, 0.5, 24, 1.1],
  [60, 2.5, 20, 0.5],
  [82, 7, 13, 1.7],
];

// Ilustrasi tanpa foto: berdua di bawah satu payung. Tokohnya bisa
// dipilih, lihat lib/tokoh.js.
export function Sepayung({
  a,
  b,
  tanggal,
  tokoh = TOKOH_AWAL,
  hidup,
  langsung,
  saatSiap,
}) {
  const [siap, setSiap] = useState(false);
  useKabar(siap, saatSiap);
  const { kertas, tinta } = PENUH.sepayung;
  return (
    <div
      className={`${gaya.layar} ${gaya.sepayung} ${kelasGerak(hidup, siap, langsung)}`}
      style={{
        background: kertas,
        color: tinta,
        "--alas": hidup && !langsung ? 12 : 4,
      }}
    >
      <div aria-hidden="true" className={gaya.hujan}>
        <span />
      </div>
      <div className={gaya.judul}>
        <p className={gaya.baris}>Hujan atau panas, berdua</p>
        <p
          className={gaya.riso}
          style={{ fontSize: ukur(19, 104, Math.max(a.length, b.length + 2)) }}
        >
          <span className={gaya.baris} style={{ "--i": 1 }}>
            {a}
          </span>
          <span className={gaya.baris} style={{ "--i": 2 }}>
            &amp; {b}
          </span>
        </p>
        <p className={gaya.baris} style={{ "--i": 3 }}>
          {tanggal}
        </p>
      </div>
      <div aria-hidden="true" className={gaya.adegan}>
        {GENANGAN.map(([kiri, bawah, lebar, jeda]) => (
          <span
            key={kiri}
            className={gaya.genangan}
            style={{
              left: `${kiri}%`,
              bottom: `${bawah - 2}%`,
              width: `${lebar}%`,
              "--jeda": `${jeda}s`,
            }}
          >
            <i />
            <i />
          </span>
        ))}
        <div className={gaya.jalanMasuk}>
          <PasanganJalan
            tokoh={tokoh}
            hidup={hidup}
            mekar={langsung ? -1 : undefined}
            saatSiap={() => setSiap(true)}
          />
        </div>
      </div>
    </div>
  );
}

const FOTO_TEDUH = "/foto/jawa.webp";
const DAUN_TEDUH = {
  depan: [
    ["rimba", "kiri"],
    ["rimba", "kanan"],
  ],
};

// Foto memenuhi layar, aksennya hanya garis tipis dan bayangan daun
export function Teduh({ a, b, tanggal, foto, hidup, langsung, saatSiap }) {
  const alamat = foto?.url ?? FOTO_TEDUH;
  const [gambar] = useState(() => [alamat, "/tema/lukis/adegan/rimba.webp"]);
  const siap = useSiap(gambar, hidup);
  useKabar(siap, saatSiap);
  const { kertas, tinta } = PENUH.teduh;
  return (
    <div
      className={`${gaya.layar} ${gaya.teduh} ${kelasGerak(hidup, siap, langsung)}`}
      style={{
        background: kertas,
        color: tinta,
        "--alas": hidup && !langsung ? 22 : 6,
      }}
    >
      <div
        className={gaya.foto}
        style={{
          backgroundImage: `url("${alamat}")`,
          backgroundPosition: foto?.posisi ?? "50% 40%",
        }}
      />
      <div aria-hidden="true" className={gaya.cahaya} />
      <div aria-hidden="true" className={gaya.redup} />
      {(!hidup || siap) && (
        <div className={gaya.daun}>
          <Adegan isi={DAUN_TEDUH} jalan={hidup} langsung={langsung} />
        </div>
      )}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className={gaya.garis}
      >
        <path d="M50 0C22 0 0 11 0 30V100" />
        <path d="M50 0C78 0 100 11 100 30V100" />
      </svg>
      <div className={gaya.keterangan}>
        <p className={gaya.baris}>Kami menikah</p>
        <p
          className={gaya.halus}
          style={{
            fontSize: ukur(19, 150, Math.max(a.length, b.length + 2) + 1),
          }}
        >
          <span className={gaya.baris} style={{ "--i": 1 }}>
            {a}
          </span>
          <span className={gaya.baris} style={{ "--i": 2 }}>
            <em>&amp;</em> {b}
          </span>
        </p>
        <p className={gaya.baris} style={{ "--i": 3 }}>
          {tanggal}
        </p>
      </div>
    </div>
  );
}

const FOTO_EMBUN = "/foto/sunyi.webp";

// Foto di balik kaca berembun. Lapisan di atasnya tembus pandang, jadi fotonya
// tetap terlihat sampai ke bawah.
export function Embun({ a, b, tanggal, foto, hidup, langsung, saatSiap }) {
  const alamat = foto?.url ?? FOTO_EMBUN;
  const posisi = foto?.posisi ?? "62% 50%";
  const [gambar] = useState(() => [alamat]);
  const siap = useSiap(gambar, hidup);
  useKabar(siap, saatSiap);
  const { kertas, tinta } = PENUH.embun;
  return (
    <div
      className={`${gaya.layar} ${gaya.embun} ${kelasGerak(hidup, siap, langsung)}`}
      style={{ background: kertas, color: tinta }}
    >
      <div
        className={gaya.foto}
        style={{
          backgroundImage: `url("${alamat}")`,
          backgroundPosition: posisi,
        }}
      />
      {hidup && siap && !langsung && (
        <KacaEmbun alamat={alamat} posisi={posisi} className={gaya.kaca} />
      )}
      <div aria-hidden="true" className={gaya.tirai} />
      <div className={gaya.atasFoto}>
        <p className={gaya.baris}>The wedding of</p>
        <p
          className={gaya.jari}
          style={{ fontSize: ukur(17, 150, a.length + b.length + 3) }}
        >
          <span>
            {a} &amp; {b}
          </span>
        </p>
        <p className={gaya.baris} style={{ "--i": 5 }}>
          {tanggal}
        </p>
      </div>
    </div>
  );
}

// Ruangan yang lampunya dinyalakan pelan: foto redup, nama, dan tanggal saja
export function Temaram({ a, b, tanggal, foto, hidup, langsung, saatSiap }) {
  const alamat = foto?.url ?? "/foto/kstudio.webp";
  const [gambar] = useState(() => [alamat]);
  const siap = useSiap(gambar, hidup);
  useKabar(siap, saatSiap);
  const { kertas, tinta } = PENUH.temaram;
  return (
    <div
      className={`${gaya.layar} ${gaya.temaram} ${kelasGerak(hidup, siap, langsung)}`}
      style={{
        background: kertas,
        color: tinta,
        "--alas": hidup && !langsung ? 25 : 7,
      }}
    >
      <div
        className={gaya.foto}
        style={{
          backgroundImage: `url("${alamat}")`,
          backgroundPosition: foto?.posisi ?? "56% 40%",
        }}
      />
      <div aria-hidden="true" className={gaya.lampu} />
      <div className={gaya.berdua}>
        <p className={gaya.baris}>The wedding of</p>
        <p
          className={gaya.baris}
          style={{
            "--i": 2,
            fontSize: ukur(12.5, 158, a.length + b.length + 3),
          }}
        >
          {a} &amp; {b}
        </p>
        <p className={gaya.baris} style={{ "--i": 4 }}>
          {tanggal}
        </p>
      </div>
    </div>
  );
}

export const ISI_PENUH = {
  sepayung: Sepayung,
  teduh: Teduh,
  embun: Embun,
  temaram: Temaram,
};
