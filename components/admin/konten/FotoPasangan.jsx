"use client";

import { useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { GAYA, UKURAN, bulanAcara, gambarPasangan } from "@/lib/feed";
import { tautanWhatsApp } from "@/lib/kontak";
import { Kosong, Status } from "../Bagian";
import { Jendela, TombolAksi } from "../Formulir";
import { catatIzinFeed } from "../aksi";
import { gayaTombol } from "../gaya";
import Kanvas, { TombolHasil } from "./Kanvas";
import Pilihan, { Geser } from "./Pilihan";

const SEKALI = 12;
const NAMA_UKURAN = Object.fromEntries(
  Object.entries(UKURAN).map(([id, u]) => [id, u.nama]),
);
const SARING = {
  semua: "Semua",
  izin: "Boleh dipakai",
  tanya: "Belum menjawab",
  tolak: "Tidak boleh",
};

// Ditampilkan selama belum ada pelanggan yang mengunggah foto
const CONTOH = {
  id: "contoh",
  wanita: "Naya",
  pria: "Raka",
  tanggal: "2027-02-20",
  izin: "contoh",
  foto: [{ url: "/foto/sunyi.webp", y: 26 }],
};

const bahan = (p, atur) => ({
  ukuran: "feed",
  gaya: "klasik",
  // Di story bagian atasnya sering berisi kepala, jadi logonya pindah ke bawah
  logo: atur?.ukuran === "story" ? "bawah" : "atas",
  foto: p.foto[0].url,
  y: p.foto[0].y,
  wanita: p.wanita,
  pria: p.pria,
  tanggal: p.tanggal,
  ...atur,
});

function Izin({ p }) {
  if (p.izin === "contoh")
    return (
      <p className="text-redup">
        Ini contoh. Begitu ada pelanggan yang mengunggah foto, gambarnya muncul
        sendiri di halaman ini.
      </p>
    );
  if (p.izin === "izin")
    return <p className="text-redup">Pasangan ini sudah mengizinkan.</p>;
  if (p.izin === "tolak")
    return (
      <p className="font-semibold text-ceri">
        Pasangan ini tidak mengizinkan fotonya tampil di Instagram.
      </p>
    );
  const wa = tautanWhatsApp(
    p.whatsapp,
    `Halo ${p.wanita} dan ${p.pria}, boleh foto undanganmu kami tampilkan di Instagram Reka? Yang tampil hanya foto, nama panggilan, dan bulan acaranya. Kalau tidak berkenan juga tidak apa-apa.`,
  );
  return (
    <div className="flex flex-col gap-3">
      <p>
        Pasangan ini belum menjawab izinnya, jadi gambarnya belum bisa diunduh.
        Mereka bisa menjawab dari akunnya, atau tanyakan lewat WhatsApp.
      </p>
      <div className="flex flex-wrap gap-3">
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className={gayaTombol("garis")}
          >
            Tanya lewat WhatsApp
          </a>
        )}
        <TombolAksi
          aksi={catatIzinFeed}
          data={{ id: p.id }}
          gaya="teks"
          yakin={`${p.wanita} dan ${p.pria} sudah mengizinkan fotonya tampil di Instagram Reka?`}
        >
          Catat sudah boleh
        </TombolAksi>
      </div>
    </div>
  );
}

function Atur({ p, onTutup }) {
  const [atur, setAtur] = useState({});
  const [kanvas, setKanvas] = useState(null);
  const data = bahan(p, atur);
  const ubah = (baru) => setAtur((lama) => ({ ...lama, ...baru }));
  return (
    <Jendela judul={`${p.wanita} & ${p.pria}`} onTutup={onTutup}>
      <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Kanvas
          gambar={gambarPasangan}
          data={data}
          onJadi={setKanvas}
          label={`Gambar ${p.wanita} dan ${p.pria}`}
          kelas={`self-start rounded-lg border border-garis max-sm:mx-auto ${data.ukuran === "story" ? "max-sm:w-[52vw]" : "max-sm:w-[70vw]"}`}
        />
        <div className="flex min-w-0 flex-col gap-5">
          <Pilihan
            label="Ukuran"
            isi={NAMA_UKURAN}
            nilai={data.ukuran}
            onPilih={(ukuran) => ubah({ ukuran })}
          />
          <Pilihan
            label="Gaya"
            isi={GAYA}
            nilai={data.gaya}
            onPilih={(gaya) => ubah({ gaya })}
          />
          {data.gaya !== "bingkai" && (
            <Pilihan
              label="Letak logo"
              isi={{ atas: "Atas", bawah: "Bawah" }}
              nilai={data.logo}
              onPilih={(logo) => ubah({ logo })}
            />
          )}
          {p.foto.length > 1 && (
            <div role="group" aria-label="Foto">
              <p className="mb-2 font-semibold">Foto</p>
              <div className="flex max-h-44 flex-wrap gap-2 overflow-y-auto p-1">
                {p.foto.map((f, i) => (
                  <button
                    key={f.url}
                    type="button"
                    aria-label={`Foto ${i + 1}`}
                    aria-pressed={data.foto === f.url}
                    onClick={() => ubah({ foto: f.url, y: f.y })}
                    className={`cursor-pointer overflow-hidden rounded aria-pressed:ring-3 aria-pressed:ring-ceri ${FOKUS}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={f.url}
                      alt=""
                      crossOrigin="anonymous"
                      loading="lazy"
                      className="size-16 object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
          <Geser
            label="Geser foto naik turun"
            nilai={data.y}
            onUbah={(y) => ubah({ y })}
          />
          <Izin p={p} />
          {p.izin !== "contoh" && (
            <TombolHasil
              kanvas={kanvas}
              terkunci={p.izin !== "izin"}
              nama={`Reka ${data.ukuran} ${p.wanita} dan ${p.pria}.jpg`}
            />
          )}
        </div>
      </div>
    </Jendela>
  );
}

export default function FotoPasangan({ daftar }) {
  const [saring, setSaring] = useState("semua");
  const [tampil, setTampil] = useState(SEKALI);
  const [dipilih, setDipilih] = useState(null);
  const semua = daftar.length ? daftar : [CONTOH];
  const hasil = semua.filter((p) => saring === "semua" || p.izin === saring);
  const terpilih = semua.find((p) => p.id === dipilih);
  return (
    <>
      {daftar.length > 0 && (
        <div className="mb-6">
          <Pilihan
            sembunyi
            label="Saring menurut izin"
            isi={SARING}
            nilai={saring}
            onPilih={(s) => {
              setSaring(s);
              setTampil(SEKALI);
            }}
          />
        </div>
      )}
      {hasil.length ? (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
          {hasil.slice(0, tampil).map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => setDipilih(p.id)}
                className={`block w-full cursor-pointer text-left ${FOKUS}`}
              >
                <Kanvas
                  malas
                  gambar={gambarPasangan}
                  data={bahan(p)}
                  label={`Atur gambar ${p.wanita} dan ${p.pria}`}
                  kelas="rounded-lg"
                />
                <span className="mt-2.5 block leading-snug font-bold">
                  {p.wanita} &amp; {p.pria}
                </span>
                <span className="mb-1.5 block text-sm text-redup">
                  {bulanAcara(p.tanggal)}
                </span>
                <Status id={p.izin} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Kosong>Belum ada yang cocok dengan pilihan ini.</Kosong>
      )}
      {hasil.length > tampil && (
        <button
          type="button"
          onClick={() => setTampil(tampil + SEKALI)}
          className={`mt-8 ${gayaTombol("garis")}`}
        >
          Tampilkan lagi
        </button>
      )}
      {terpilih && <Atur p={terpilih} onTutup={() => setDipilih(null)} />}
    </>
  );
}
