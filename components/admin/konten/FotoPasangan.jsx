"use client";

import { ImageUp } from "lucide-react";
import { useEffect, useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { GAYA, UKURAN, bulanAcara, gambarPasangan } from "@/lib/feed";
import { siapkanFoto } from "@/lib/foto";
import { tautanWhatsApp } from "@/lib/kontak";
import { hariJakarta } from "@/lib/tanggal";
import { Kosong, Status } from "../Bagian";
import { Centang, Jendela, Kolom, TombolAksi } from "../Formulir";
import { catatIzinFeed } from "../aksi";
import { KOLOM, gayaTombol } from "../gaya";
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

// Foto dari HP atau laptop admin. Hanya dipakai di browser ini, jadi tidak
// memakan penyimpanan.
function DataSendiri({ p, onUbah }) {
  const kolom = (nama) => ({
    value: p[nama],
    onChange: (e) =>
      (e.target.value || nama !== "tanggal") &&
      onUbah({ [nama]: e.target.value }),
    className: KOLOM,
  });
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Kolom label="Nama wanita">
          <input maxLength={20} autoComplete="off" {...kolom("wanita")} />
        </Kolom>
        <Kolom label="Nama pria">
          <input maxLength={20} autoComplete="off" {...kolom("pria")} />
        </Kolom>
      </div>
      <Kolom
        label="Tanggal acara"
        ket="Yang tertulis hanya bulan dan tahunnya."
      >
        <input type="date" {...kolom("tanggal")} />
      </Kolom>
    </>
  );
}

function Atur({ p, onUbah, onTutup }) {
  const [boleh, setBoleh] = useState(false);
  const [atur, setAtur] = useState({});
  const [kanvas, setKanvas] = useState(null);
  const data = bahan(p, atur);
  const ubah = (baru) => setAtur((lama) => ({ ...lama, ...baru }));
  return (
    <Jendela
      judul={onUbah ? "Foto dari kamu" : `${p.wanita} & ${p.pria}`}
      onTutup={onTutup}
    >
      <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Kanvas
          gambar={gambarPasangan}
          data={data}
          onJadi={setKanvas}
          label={`Gambar ${p.wanita} dan ${p.pria}`}
          kelas={`self-start rounded-lg border border-garis max-sm:mx-auto ${data.ukuran === "story" ? "max-sm:w-[52vw]" : "max-sm:w-[70vw]"}`}
        />
        <div className="flex min-w-0 flex-col gap-5">
          {onUbah && <DataSendiri p={p} onUbah={onUbah} />}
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
          {onUbah ? (
            <Centang
              label="Orang di foto ini sudah mengizinkan"
              checked={boleh}
              onChange={(e) => setBoleh(e.target.checked)}
            />
          ) : (
            <Izin p={p} />
          )}
          {p.izin !== "contoh" && (
            <TombolHasil
              kanvas={kanvas}
              terkunci={onUbah ? !boleh : p.izin !== "izin"}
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
  const [sendiri, setSendiri] = useState(null);
  const [galat, setGalat] = useState("");
  const alamat = sendiri?.foto[0].url;
  useEffect(() => {
    if (alamat) return () => URL.revokeObjectURL(alamat);
  }, [alamat]);
  const unggah = async (e) => {
    const [berkas] = e.target.files;
    e.target.value = "";
    if (!berkas) return;
    setGalat("");
    try {
      const { url } = await siapkanFoto(berkas);
      setSendiri({
        id: "sendiri",
        wanita: "Wanita",
        pria: "Pria",
        tanggal: hariJakarta(new Date().toISOString()),
        izin: "sendiri",
        foto: [{ url, y: 30 }],
      });
    } catch (x) {
      setGalat(x.message);
    }
  };
  const semua = daftar.length ? daftar : [CONTOH];
  const hasil = semua.filter((p) => saring === "semua" || p.izin === saring);
  const terpilih = semua.find((p) => p.id === dipilih);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-white p-5 lg:border lg:border-garis">
        <p className="min-w-0 flex-1 basis-64 text-pretty">
          Punya foto sendiri? Pilih fotonya, isi nama, lalu unduh gambar yang
          sudah berlogo Reka.
        </p>
        <label
          className={`cursor-pointer gap-2 has-focus-visible:outline-3 has-focus-visible:outline-ceri ${gayaTombol("utama")}`}
        >
          <ImageUp aria-hidden="true" size={20} />
          Unggah foto
          <input
            type="file"
            accept="image/*"
            onChange={unggah}
            className="sr-only"
          />
        </label>
        <p role="alert" className="w-full font-semibold text-ceri empty:hidden">
          {galat}
        </p>
      </div>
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
      {sendiri && (
        <Atur
          p={sendiri}
          onUbah={(baru) => setSendiri((lama) => ({ ...lama, ...baru }))}
          onTutup={() => setSendiri(null)}
        />
      )}
    </>
  );
}
