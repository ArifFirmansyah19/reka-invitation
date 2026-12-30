"use client";

import { useEffect } from "react";
import { WarnaGambar } from "@/components/undangan/GambarTema";
import Lukisan from "@/components/undangan/Lukisan";
import { ISI_PENUH } from "@/components/undangan/SampulPenuh";
import Gerbang, { putarPintu } from "@/components/undangan/Gerbang";
import Rumoh, { NamaCahaya } from "@/components/undangan/Rumoh";
import gayaRumoh from "@/components/undangan/Rumoh.module.css";
import Taman from "@/components/undangan/Taman";
import { LUKISAN } from "@/lib/lukisan";
import { uraiTanggal } from "@/lib/tanggal";
import { SAMPUL_ADAT } from "./SampulAdat";
import { SAMPUL_BARU } from "./SampulBaru";
import { gambar, pas } from "./alatSampul";
import { Luruh, LuruhAnggrek, Napas, gaya } from "./GerakSampul";
import { LATAR } from "./latar";

const KUNTUM = [
  "M0-9c4 3 5 8 0 12c-5-4-4-9 0-12z",
  "M-1 2c-2 5-6 6-10 3c1-5 5-6 10-3z",
  "M1 2c2 5 6 6 10 3c-1-5-5-6-10-3z",
];

function Ronce({ a, b, panjang, tanggal, foto, hidup }) {
  return (
    <>
      <div
        className="absolute inset-0 bg-cover bg-[position:54%_100%] overflow-hidden"
        style={gambar("siger", foto)}
      >
        <Napas />
      </div>
      <div className="absolute inset-0 bg-linear-to-t from-[color:var(--w-23281f,#23281F)] from-6% via-[color:var(--w-23281f,#23281F)]/60 via-32% to-transparent to-62%" />
      <svg
        aria-hidden="true"
        viewBox="0 0 30 320"
        className={`absolute top-0 left-[3cqi] h-full w-[16.7cqi] ${gaya.gantung}`}
      >
        <path d="M15 0v262" stroke="var(--w-8fa06b,#8FA06B)" strokeWidth="1" />
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i} transform={`translate(15 ${10 + i * 24})`}>
            {KUNTUM.map((d) => (
              <path
                key={d}
                d={d}
                fill="var(--w-fffdf4,#FFFDF4)"
                stroke="var(--w-d9d2b0,#D9D2B0)"
                strokeWidth=".5"
              />
            ))}
            <circle cy="3" r="1.4" fill="var(--w-e9c95b,#E9C95B)" />
          </g>
        ))}
      </svg>
      {hidup && (
        <Luruh
          warna={["var(--w-fffdf4,#FFFDF4)", "var(--w-f4ebc6,#F4EBC6)"]}
          jumlah={6}
        />
      )}
      <div className="absolute right-[5cqi] bottom-[9cqi] left-[21cqi] text-[color:var(--w-f4ebc6,#F4EBC6)]">
        <p
          className="font-[family-name:var(--font-bodoni)] leading-none italic"
          style={pas(20, 118, panjang + 1.5)}
        >
          {a}
          <br />
          &amp; {b}
        </p>
        <p className="mt-[4cqi] text-[4.6cqi] font-semibold text-white">
          {tanggal.panjang}
        </p>
      </div>
    </>
  );
}

// Kelir yang menyala dari belakang, dengan gunungan di tengahnya. Kalau ada foto
// sendiri, fotonya mengisi kelir dan gunungannya mengapit nama.
function Kayon({ a, b, panjang, tanggal, foto }) {
  const gunungan = "/tema/kayon/gunungan.webp";
  return (
    <>
      <div className="absolute inset-0 bg-[color:var(--w-8c3f18,#8C3F18)]" />
      <div
        className={`absolute inset-0 bg-[radial-gradient(95cqi_105cqi_at_50%_36%,var(--w-ffe9b0,#FFE9B0),#EFA94F_38%,#8C3F18_72%,var(--w-2f1b12,#2F1B12))] ${gaya.pendar}`}
      />
      {foto && (
        <div
          className="absolute inset-x-0 top-0 h-[76%] bg-cover [mask-image:linear-gradient(#000_62%,transparent)]"
          style={gambar("", foto)}
        />
      )}
      <div className="absolute inset-x-0 bottom-0 h-[46%] bg-linear-to-t from-[color:var(--w-2f1b12,#2F1B12)] from-46% to-transparent" />
      {(foto ? [-1, 1] : [0]).map((sisi) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={sisi}
          src={gunungan}
          alt=""
          className={`absolute max-w-none -translate-x-1/2 ${gaya.tegak}`}
          style={
            foto
              ? {
                  height: "72cqi",
                  left: `${50 + sisi * 50}%`,
                  bottom: "-8cqi",
                  rotate: `${sisi * -4}deg`,
                }
              : { height: "118cqi", left: "50%", top: "9cqi" }
          }
        />
      ))}
      <div className="absolute inset-x-[6cqi] bottom-[7cqi] text-center text-[color:var(--w-f6e3b8,#F6E3B8)]">
        <p
          className="font-[family-name:var(--font-cormorant)] leading-[0.95] font-semibold"
          style={
            foto
              ? pas(14, 88, panjang + 2)
              : pas(15.5, 172, a.length + b.length + 3)
          }
        >
          {foto ? (
            <>
              {a}
              <br />
              &amp; {b}
            </>
          ) : (
            <span className="whitespace-nowrap">
              {a} &amp; {b}
            </span>
          )}
        </p>
        <p className="mt-[2.5cqi] text-[4.6cqi] font-semibold text-white">
          {tanggal.pendek}
        </p>
      </div>
    </>
  );
}

// Pintu regol terbuka sedikit. Kalau ada foto sendiri, pintunya terbuka lebar
// dan fotonya terlihat di dalam.
function Regol({ a, b, tanggal, foto, hidup }) {
  return (
    <>
      <Gerbang
        foto={foto}
        gerak={(sisi) =>
          hidup
            ? {
                initial: { rotateY: putarPintu(sisi, foto ? 74 : 20) },
                // Terbuka pelan, menunggu sebentar, lalu menutup lagi
                animate: {
                  rotateY: [20, 66, 66, 20].map((sudut) =>
                    putarPintu(sisi, foto ? 94 - sudut : sudut),
                  ),
                },
                transition: {
                  duration: 7,
                  times: [0, 0.4, 0.6, 1],
                  ease: "easeInOut",
                  repeat: Infinity,
                  repeatDelay: 0.6,
                },
              }
            : { style: { rotateY: putarPintu(sisi, foto ? 74 : 20) } }
        }
      />
      <div className="absolute inset-x-[5cqi] bottom-[4cqi] text-center text-[color:var(--w-f2d592,#F2D592)]">
        <p
          className="font-[family-name:var(--font-gilda)] leading-none whitespace-nowrap"
          style={pas(12, 158, a.length + b.length + 3)}
        >
          {a} &amp; {b}
        </p>
        <p className="mt-[2.4cqi] text-[4.6cqi] font-semibold text-white">
          {tanggal.pendek}
        </p>
      </div>
    </>
  );
}

function TamanSari({ a, b, panjang, tanggal, foto }) {
  return (
    <>
      <Taman foto={foto} />
      <div className="absolute inset-x-[9cqi] top-[69.5%] text-center text-[color:var(--w-4f1714,#4F1714)]">
        <p
          className="font-[family-name:var(--font-pinyon)] leading-[0.95]"
          style={pas(15, 150, panjang + 2)}
        >
          {a}
          <br />
          &amp; {b}
        </p>
        <p className="mt-[2cqi] text-[4.4cqi] font-bold">{tanggal.pendek}</p>
      </div>
    </>
  );
}

function Seulanga({ a, b, tanggal, foto }) {
  return (
    <Rumoh foto={foto} luruh={4}>
      <p className={gayaRumoh.judul}>THE WEDDING OF</p>
      <NamaCahaya a={a} b={b} />
      <p className={`mb-[7cqh] ${gayaRumoh.tanggal} ${gayaRumoh.angka}`}>
        {tanggal.titik}
      </p>
    </Rumoh>
  );
}

// Sampul adat berupa lukisan cat air, daftarnya di lib/lukisan.js
const SAMPUL_LUKIS = Object.fromEntries(
  Object.keys(LUKISAN).map((id) => {
    const SampulLukis = ({ a, b, tanggal, foto, ...gerak }) => (
      <Lukisan
        id={id}
        a={a}
        b={b}
        tanggal={tanggal.panjang}
        foto={foto}
        hidup={gerak.hidup}
        langsung={gerak.langsung}
        saatSiap={gerak.saatSiap}
      />
    );
    return [id, SampulLukis];
  }),
);

// Ilustrasi dan foto satu layar penuh
const SAMPUL_PENUH = Object.fromEntries(
  Object.entries(ISI_PENUH).map(([id, IsiPenuh]) => {
    const Penuh = ({ a, b, tanggal, foto, tokoh, ...gerak }) => (
      <IsiPenuh
        a={a}
        b={b}
        tanggal={tanggal.panjang}
        tokoh={tokoh}
        foto={foto}
        hidup={gerak.hidup}
        langsung={gerak.langsung}
        saatSiap={gerak.saatSiap}
      />
    );
    return [id, Penuh];
  }),
);

function Siger({ a, b, panjang, foto, hidup }) {
  return (
    <>
      <div
        className="absolute inset-0 bg-cover bg-[position:58%_100%] overflow-hidden"
        style={gambar("siger", foto)}
      >
        <Napas />
      </div>
      {foto && (
        <div className="absolute inset-x-0 top-0 h-[52%] bg-linear-to-b from-[color:var(--w-d9dada,#D9DADA)] from-55% to-transparent" />
      )}
      {hidup && (
        <Luruh warna={["var(--w-ffffff,#FFFFFF)", "var(--w-fbe9b7,#FBE9B7)"]} />
      )}
      <div className="absolute inset-x-[6cqi] top-[10cqi] text-center text-[color:var(--w-4a3a1c,#4A3A1C)]">
        <p className="text-[4.6cqi] font-semibold">Akad dan resepsi</p>
        <p
          className="mt-[2cqi] font-[family-name:var(--font-gilda)] leading-[1.1]"
          style={pas(17, 130, panjang + 2)}
        >
          {a}
          <br />
          &amp; {b}
        </p>
      </div>
    </>
  );
}

function Bali({ a, b, panjang, tanggal, foto }) {
  return (
    <>
      <div
        className="absolute inset-x-0 top-0 h-[62%] bg-cover bg-[position:60%_0%] overflow-hidden"
        style={gambar("bali", foto)}
      >
        <Napas />
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 200 20"
        preserveAspectRatio="none"
        className="absolute top-[calc(62%-5cqi)] left-0 h-[10cqi] w-full"
      >
        <rect width="200" height="20" fill="var(--w-6b1546,#6B1546)" />
        {/* Satu belah ketupat lebih di kiri, supaya bannya berjalan tanpa putus */}
        <g className={gaya.ban}>
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i} transform={`translate(${i * 20 - 10} 10)`}>
              <path d="M0-8L8 0 0 8-8 0z" fill="var(--w-f7be4b,#F7BE4B)" />
              <circle r="2.5" fill="var(--w-6b1546,#6B1546)" />
            </g>
          ))}
        </g>
      </svg>
      <div className="absolute inset-x-[6cqi] top-[calc(62%+11cqi)] text-center text-white">
        <p
          className="font-[family-name:var(--font-gloock)] leading-[1.1] text-[color:var(--w-f7be4b,#F7BE4B)]"
          style={pas(15, 130, panjang + 2)}
        >
          {a} &amp;
          <br />
          {b}
        </p>
        <p className="mt-[5cqi] text-[4.6cqi] font-semibold">
          {tanggal.pendek}
        </p>
      </div>
    </>
  );
}

// Anggrek bulan putih yang menjuntai di sisi foto. Bunganya potongan foto asli,
// lihat seni/sumber-foto.md.
const ANGGREK = "/tema/anggrek";

function Bunga({ a, b, panjang, tanggal, foto, hidup }) {
  return (
    <>
      <div className={gaya.sinar} aria-hidden="true" />
      <div className="absolute top-[13cqi] right-[9cqi] h-[96cqi] w-[63cqi] overflow-hidden rounded-t-full">
        <div
          className="absolute inset-0 bg-size-[150%] bg-[position:42%_4%]"
          style={gambar("bunga", foto)}
        >
          <Napas />
        </div>
      </div>
      <span
        aria-hidden="true"
        className="absolute top-[9.5cqi] right-[5.5cqi] h-[103cqi] w-[70cqi] rounded-t-full border-[0.35cqi] border-[color:var(--w-6b2337,#6B2337)]/45"
      />
      <div className="absolute -top-[9cqi] -left-[21cqi] w-[56cqi] -scale-x-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${ANGGREK}/lengkung.webp`}
          alt=""
          className={`w-full max-w-none ${gaya.anggrekAtas}`}
        />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${ANGGREK}/juntai.webp`}
        alt=""
        className={`absolute -bottom-[2cqi] -left-[12cqi] w-[60cqi] max-w-none drop-shadow-[0_2cqi_3cqi_rgb(74_26_40/0.28)] ${gaya.anggrek}`}
      />
      {hidup && <LuruhAnggrek />}
      <div className="absolute right-[7cqi] bottom-[9cqi] w-[46cqi] text-right text-[color:var(--w-5b1e30,#5B1E30)]">
        <p
          className="font-[family-name:var(--font-gilda)] leading-[1.06] tracking-[-0.02em]"
          style={pas(14.5, 62, panjang + 1.4)}
        >
          {a}
          <br />
          &amp; {b}
        </p>
        <p className="mt-[3cqi] text-[4.4cqi] font-semibold">
          {tanggal.pendek}
        </p>
      </div>
    </>
  );
}

function Rimba({ a, b, panjang, tanggal, foto, hidup }) {
  return (
    <>
      <div
        className="absolute inset-0 bg-size-[auto_100%] bg-[position:62%_100%] overflow-hidden"
        style={gambar("rimba", foto)}
      >
        <Napas />
      </div>
      {hidup && (
        <Luruh
          bentuk="daun"
          warna={[
            "var(--w-9dbb6a,#9DBB6A)",
            "var(--w-d9a441,#D9A441)",
            "var(--w-5f8f4e,#5F8F4E)",
          ]}
        />
      )}
      <div className="absolute inset-x-0 top-0 h-[31%] bg-[color:var(--w-17301f,#17301F)] px-[7cqi] pt-[9cqi] text-[color:var(--w-f4ebd9,#F4EBD9)]">
        <p
          className="font-[family-name:var(--font-bodoni)] leading-[1.02] italic"
          style={pas(18, 140, panjang + 4)}
        >
          {a}
          <br />
          dan {b}
        </p>
      </div>
      <p className="absolute inset-x-0 bottom-0 bg-[color:var(--w-17301f,#17301F)] px-[7cqi] py-[4cqi] text-[4.6cqi] font-semibold text-[color:var(--w-f4ebd9,#F4EBD9)]">
        {tanggal.pendek}, di kebun
      </p>
    </>
  );
}

function Sunyi({ a, b, panjang, tanggal, foto }) {
  return (
    <div className="text-tinta">
      <p
        className="absolute top-[9cqi] left-[8cqi] leading-[1.12] font-medium tracking-[-0.04em]"
        style={pas(15, 130, panjang)}
      >
        {a}
        <br />
        {b}
      </p>
      <div
        className="absolute right-0 bottom-0 h-[56%] w-[74%] bg-size-[150%] bg-[position:48%_34%] overflow-hidden"
        style={gambar("sunyi", foto)}
      >
        <Napas />
      </div>
      <p className="absolute bottom-[8cqi] left-[8cqi] text-[5.5cqi] leading-[1.35] font-semibold">
        {tanggal.angka.map((angka, i) => (
          <span key={i} className="block">
            {angka}
          </span>
        ))}
      </p>
    </div>
  );
}

function PanelKomik({
  posisi,
  foto,
  perbesar,
  gambar = "santai",
  ukuran = "290%",
}) {
  if (foto)
    return (
      <div className="relative overflow-hidden border-[1cqi] border-black contrast-[1.35] grayscale">
        <div
          className={`absolute inset-0 ${gaya.panel} ${perbesar ? "scale-160" : ""}`}
          style={{
            background: `radial-gradient(#111 24%, transparent 26%) 0 0 / 1.6cqi 1.6cqi, url("${foto.url}") ${foto.posisi} / cover`,
            backgroundBlendMode: "soft-light",
          }}
        />
      </div>
    );
  return (
    <div className="relative overflow-hidden border-[1cqi] border-black contrast-[1.35] grayscale">
      <div
        className={`absolute inset-0 ${gaya.panel}`}
        style={{
          background: `radial-gradient(#111 24%, transparent 26%) 0 0 / 1.6cqi 1.6cqi, url("/foto/${gambar}.webp") ${posisi} / ${ukuran}`,
          backgroundBlendMode: "soft-light",
        }}
      />
    </div>
  );
}

function Komik({ a, b, tanggal, foto, foto2 }) {
  return (
    <div className="absolute inset-[3cqi] grid grid-cols-2 grid-rows-[27%_1fr_25%] gap-[2.5cqi] text-center text-black">
      <p className="col-span-2 grid place-items-center border-[1cqi] border-black bg-[color:var(--w-ffd400,#FFD400)] font-[family-name:var(--font-bangers)] text-[15cqi] leading-[0.95] tracking-[0.02em] text-[color:var(--w-d30027,#D30027)]">
        <span className={gaya.dentum}>
          Episode terakhir:
          <br />
          SAH!
        </span>
      </p>
      <PanelKomik posisi="27% 4%" foto={foto} />
      <PanelKomik
        posisi="17% 44%"
        gambar="santai-wanita"
        ukuran="150%"
        foto={foto2 ?? foto}
        perbesar={!foto2}
      />
      <div className="col-span-2 flex flex-col items-center justify-center border-[1cqi] border-black bg-white">
        <p
          className="font-[family-name:var(--font-bangers)] leading-none tracking-[0.02em]"
          style={pas(14, 180, a.length + b.length + 3)}
        >
          {a} x {b}
        </p>
        <p className="mt-[2cqi] text-[4.6cqi] font-bold">
          Tayang {tanggal.pendek}
        </p>
      </div>
    </div>
  );
}

function Rilis({ a, b, panjang, tanggal, foto }) {
  return (
    <>
      <div
        className="absolute inset-x-[8cqi] top-[9cqi] aspect-square bg-size-[118%] bg-[position:50%_8%] overflow-hidden"
        style={gambar("santai", foto)}
      >
        <Napas />
      </div>
      <div className="absolute inset-x-[8cqi] top-[101cqi] text-[color:var(--w-160e33,#160E33)]">
        <p
          className="font-[family-name:var(--font-unbounded)] leading-[1.15] font-bold tracking-[-0.03em]"
          style={pas(11, 88, panjang + 2)}
        >
          {a}
          <br />
          &amp; {b}
        </p>
        <p className="mt-[2.5cqi] text-[4.8cqi] font-semibold">
          Rilis {tanggal.pendek}
        </p>
        <div className="mt-[7cqi] h-[1.4cqi] bg-[color:var(--w-160e33,#160E33)]/30">
          <div
            className={`h-full w-[68%] bg-[color:var(--w-160e33,#160E33)] ${gaya.maju}`}
          />
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 160 40"
          className="mx-auto mt-[5cqi] block w-[62cqi]"
          fill="var(--w-160e33,#160E33)"
          stroke="var(--w-160e33,#160E33)"
          strokeWidth="3"
        >
          <path d="M18 10v20M36 10L20 20l16 10zM142 10v20M124 10l16 10-16 10z" />
          <g className={gaya.detak}>
            <circle cx="80" cy="20" r="18" />
            <path
              d="M75 12v16M85 12v16"
              stroke="var(--w-ff8a3d,#FF8A3D)"
              strokeWidth="4.5"
            />
          </g>
        </svg>
      </div>
    </>
  );
}

function Loket({ a, b, panjang, tanggal, lubang, hidup }) {
  return (
    <div className="text-[color:var(--w-1b1714,#1B1714)]">
      <div className="absolute inset-x-[8cqi] top-[9cqi]">
        <p className="text-[5cqi] font-bold">Tiket masuk nikahan</p>
        <p
          className="mt-[7cqi] font-[family-name:var(--font-anton)] leading-[1.08] whitespace-nowrap uppercase"
          style={pas(32, 168, panjang + 2)}
        >
          {a}
          <br />
          &amp; {b}
        </p>
      </div>
      <div className="absolute inset-x-0 bottom-[36%] border-t-3 border-dashed border-[color:var(--w-1b1714,#1B1714)]" />
      <div
        className="absolute bottom-[calc(36%-6cqi)] -left-[6cqi] size-[12cqi] rounded-full"
        style={{ background: lubang }}
      />
      <div
        className="absolute -right-[6cqi] bottom-[calc(36%-6cqi)] size-[12cqi] rounded-full"
        style={{ background: lubang }}
      />
      <div className="absolute inset-x-[8cqi] bottom-[9cqi]">
        <p className="flex justify-between text-[5cqi] font-bold">
          <span>{tanggal.pendek}</span>
          <span>2 orang</span>
        </p>
        <div
          aria-hidden="true"
          className="relative mt-[7cqi] h-[22cqi] bg-[repeating-linear-gradient(90deg,#1B1714_0_3px,transparent_3px_5px,#1B1714_5px_6px,transparent_6px_10px,#1B1714_10px_15px,transparent_15px_18px)]"
        >
          {hidup && <span className={gaya.pindai} />}
        </div>
      </div>
    </div>
  );
}

const ISI = {
  ...SAMPUL_BARU,
  ...SAMPUL_ADAT,
  kayon: Kayon,
  regol: Regol,
  tamansari: TamanSari,
  seulanga: Seulanga,
  ...SAMPUL_LUKIS,
  ...SAMPUL_PENUH,
  ronce: Ronce,
  siger: Siger,
  bali: Bali,
  bunga: Bunga,
  rimba: Rimba,
  sunyi: Sunyi,
  komik: Komik,
  rilis: Rilis,
  loket: Loket,
};

// Sampul yang punya gerakan sendiri kalau diberi hidup
// Taman Sari dan Seulanga memang selalu bergerak, jadi tidak perlu
const SENDIRI = new Set([
  ...Object.keys(SAMPUL_LUKIS),
  ...Object.keys(SAMPUL_PENUH),
]);
export const BERGERAK = new Set(
  Object.keys(ISI).filter((id) => !["tamansari", "seulanga"].includes(id)),
);

const LETAK = {
  atas: "justify-start",
  tengah: "justify-center",
  bawah: "justify-end",
};
const BENTUK_FOTO = {
  kotak: "",
  lengkung: "rounded-t-full",
  bulat: "aspect-square! rounded-full",
};

// Sampul dari gambar yang diunggah admin. Nama, tanggal, dan foto pasangan
// ditulis di atasnya sesuai pilihan di menu Tema.
function Gambar({ a, b, panjang, tanggal, foto, sampul }) {
  const bentuk = foto && BENTUK_FOTO[sampul.bingkai];
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center px-[9cqi] py-[14cqi] text-center ${LETAK[sampul.posisi] ?? LETAK.tengah}`}
      style={{
        color: sampul.warna,
        background: `url("${sampul.alamat}") center / cover`,
      }}
    >
      {bentuk !== undefined && foto && (
        <div
          className={`mb-[7cqi] aspect-3/4 w-[56cqi] shrink-0 bg-cover ${bentuk}`}
          style={gambar("", foto)}
        />
      )}
      <p
        className="leading-[1.15]"
        style={{ ...pas(17, 125, panjang + 2), fontFamily: sampul.hurufCss }}
      >
        {a}
        <br />
        &amp; {b}
      </p>
      <p className="mt-[5cqi] text-[4.8cqi] font-semibold">{tanggal.pendek}</p>
    </div>
  );
}

// tema adalah objek tema. foto berisi foto unggahan, kalau kosong memakai foto
// contoh milik temanya. hidup: sampulnya bergerak.
// langsung: bergerak tanpa pembukaan. saatSiap dipanggil begitu gerakannya mulai.
export default function Sampul({
  tema,
  wanita,
  pria,
  tanggal,
  foto = [],
  lubang = "var(--w-ffffff,#FFFFFF)",
  tokoh,
  hidup,
  langsung,
  saatSiap,
}) {
  const desain = tema.desain ?? tema.id;
  const Isi = desain === "gambar" ? Gambar : (ISI[desain] ?? Bunga);
  // Sampul yang harus memuat lukisannya dulu memberi kabar sendiri
  useEffect(() => {
    if (hidup && !SENDIRI.has(desain)) saatSiap?.();
  }, [hidup, desain, saatSiap]);
  const isiFoto = foto.length ? foto : (tema.fotoContoh ?? []);
  return (
    <div
      className={`@container relative aspect-9/16 w-full overflow-hidden leading-[1.3] ${hidup ? gaya.gerak : ""}`}
      // Sampul yang belum terlihat tidak digambar dulu, supaya katalog ringan
      style={{
        ...tema.warna,
        background: LATAR[desain] ?? tema.gelap,
        contentVisibility: "auto",
      }}
    >
      <WarnaGambar value={tema.warnaGambar}>
        <Isi
          a={wanita}
          b={pria}
          panjang={Math.max(wanita.length, pria.length)}
          tanggal={uraiTanggal(tanggal)}
          foto={isiFoto[0]}
          foto2={isiFoto[1]}
          sampul={tema.sampul}
          lubang={lubang}
          tokoh={tokoh}
          hidup={hidup}
          langsung={langsung}
          saatSiap={saatSiap}
        />
      </WarnaGambar>
    </div>
  );
}
