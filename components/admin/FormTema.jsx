"use client";

import { useState } from "react";
import Sampul from "@/components/landing/Sampul";
import { CONTOH } from "@/lib/contoh";
import { rupiah } from "@/lib/paket";
import { HURUF, TEMA } from "@/lib/tema";
import { KotakFoto } from "./EditorUndangan";
import { FormAksi, Jendela, Kolom } from "./Formulir";
import PilihLagu from "./PilihLagu";
import { simpanTema } from "./aksi";
import { KOLOM, gayaTombol } from "./gaya";
import { unggahFoto } from "./unggah";

const SAMPUL_AWAL = {
  gambar: "",
  warna: "#1F1B1D",
  huruf: "sambung",
  posisi: "tengah",
  bingkai: "tanpa",
};
const POSISI = { atas: "Atas", tengah: "Tengah", bawah: "Bawah" };
const BINGKAI = {
  tanpa: "Tanpa foto",
  kotak: "Kotak",
  lengkung: "Lengkung",
  bulat: "Bulat",
};

const Opsi = ({ isi }) =>
  Object.entries(isi).map(([nilai, nama]) => (
    <option key={nilai} value={nilai}>
      {nama}
    </option>
  ));

function PilihFoto({ ada, label, onPilih, onKabar }) {
  const [proses, setProses] = useState(false);
  return (
    <label className={`${gayaTombol("garis")} focus-within:outline-3`}>
      {proses ? "Mengunggah" : `${ada ? "Ganti" : "Unggah"} ${label}`}
      <input
        type="file"
        accept="image/*"
        disabled={proses}
        className="sr-only"
        onChange={async (e) => {
          const file = e.target.files[0];
          e.target.value = "";
          if (!file) return;
          setProses(true);
          onKabar("");
          try {
            onPilih(await unggahFoto("undangan", file));
          } catch (galat) {
            onKabar(galat.message);
          }
          setProses(false);
        }}
      />
    </label>
  );
}

// Dipakai untuk menambah template baru dan mengubah yang sudah ada
export default function FormTema({
  tema,
  kelas,
  lagu,
  jenis,
  alamatFoto,
  onTutup,
}) {
  const bawaan = TEMA.some((t) => t.id === tema.id);
  const [desain, setDesain] = useState(tema.desain ?? "gambar");
  const [gelap, setGelap] = useState(tema.gelap ?? "#8C1D3F");
  const [aksen, setAksen] = useState(tema.aksen ?? "#FFC7D1");
  const [foto, setFoto] = useState({
    berkas: tema.foto ?? "",
    tampil: tema.foto ? alamatFoto + tema.foto : "",
    y: tema.foto_y ?? 30,
  });
  const [sampul, setSampul] = useState({ ...SAMPUL_AWAL, ...tema.sampul });
  const [gambar, setGambar] = useState(
    tema.sampul ? alamatFoto + tema.sampul.gambar : "",
  );
  const [demo, setDemo] = useState({
    wanita: null,
    pria: null,
    galeri: [],
    ...tema.foto_demo,
  });
  // Foto yang baru diunggah ditampilkan dari memori browser
  const [baru, setBaru] = useState({});
  const [kabar, setKabar] = useState("");
  const ubahSampul = (nama) => (e) =>
    setSampul((lama) => ({ ...lama, [nama]: e.target.value }));
  const dariGambar = desain === "gambar";
  const alamatDemo = (url) => baru[url] ?? alamatFoto + url;
  const catatFoto = (f, tampil) =>
    tampil && setBaru((lama) => ({ ...lama, [f.url]: tampil }));

  const pratinjau = {
    desain,
    gelap,
    sampul: { ...sampul, alamat: gambar, hurufCss: HURUF[sampul.huruf][1] },
    fotoContoh: foto.tampil
      ? [{ url: foto.tampil, posisi: `50% ${foto.y}%` }]
      : dariGambar && sampul.bingkai !== "tanpa"
        ? [{ url: "/foto/kstudio.webp", posisi: "50% 12%" }]
        : [],
  };

  return (
    <Jendela
      judul={tema.id ? `Ubah template ${tema.nama}` : "Tambah template"}
      onTutup={onTutup}
    >
      <FormAksi
        aksi={simpanTema}
        tombol="Simpan template"
        onBerhasil={onTutup}
        siapkan={(isi) => isi.set("foto_demo", JSON.stringify(demo))}
      >
        <input type="hidden" name="id" value={tema.id ?? ""} />
        <input type="hidden" name="foto" value={foto.berkas} />
        <input type="hidden" name="foto_y" value={foto.y} />
        <input type="hidden" name="sampul_gambar" value={sampul.gambar} />

        <div className="grid gap-x-7 gap-y-6 sm:grid-cols-[210px_1fr]">
          <div className="mx-auto w-full max-w-[210px]">
            {dariGambar && !gambar ? (
              <p className="grid aspect-9/16 place-items-center rounded border-[1.5px] border-dashed border-tepi p-4 text-center text-sm text-redup">
                Gambar sampul akan tampil di sini
              </p>
            ) : (
              <Sampul
                tema={pratinjau}
                lubang={gelap}
                wanita={CONTOH.wanita.panggilan}
                pria={CONTOH.pria.panggilan}
                tanggal={CONTOH.tanggal}
              />
            )}
          </div>

          <div className="grid content-start gap-4">
            <Kolom label="Nama template">
              <input
                name="nama"
                required
                maxLength={60}
                defaultValue={tema.nama}
                className={KOLOM}
              />
            </Kolom>
            <Kolom label="Kelas" ket="Menentukan harga undangannya.">
              <select
                name="paket_id"
                required
                defaultValue={tema.paket_id ?? kelas[0]?.id}
                className={KOLOM}
              >
                {kelas.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}, {rupiah(k.harga)}
                  </option>
                ))}
              </select>
            </Kolom>
            <Kolom
              label="Jenis tema"
              ket="Pilih yang ada, atau tulis jenis baru."
            >
              <input
                name="kategori"
                list="jenis-tema"
                required
                maxLength={40}
                defaultValue={tema.kategori}
                placeholder="Misalnya Floral atau Adat"
                className={KOLOM}
              />
              <datalist id="jenis-tema">
                {jenis.map((j) => (
                  <option key={j} value={j} />
                ))}
              </datalist>
            </Kolom>
            <Kolom
              label="Susunan sampul"
              ket={
                bawaan
                  ? "Susunan template bawaan tidak bisa ditukar."
                  : dariGambar
                    ? "Gambarnya bisa kamu buat di Canva. Kosongkan tempat untuk nama."
                    : "Warna dan hiasan sampulnya mengikuti template itu."
              }
            >
              <select
                name="desain"
                value={desain}
                disabled={bawaan}
                onChange={(e) => setDesain(e.target.value)}
                className={KOLOM}
              >
                <option value="gambar">Gambar buatan sendiri</option>
                <optgroup label="Ikuti template bawaan">
                  {TEMA.filter((t) => t.siap !== false || t.id === desain).map(
                    (t) => (
                      <option key={t.id} value={t.id}>
                        {t.nama}
                      </option>
                    ),
                  )}
                </optgroup>
              </select>
            </Kolom>
            {dariGambar && (
              <>
                <div>
                  <PilihFoto
                    ada={gambar}
                    label="gambar sampul"
                    onKabar={setKabar}
                    onPilih={({ berkas, tampil }) => {
                      setSampul((lama) => ({ ...lama, gambar: berkas }));
                      setGambar(tampil);
                    }}
                  />
                  <p className="mt-1.5 text-sm text-redup">
                    Ukuran tegak 1080 x 1920 piksel, JPG atau PNG.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Kolom label="Huruf nama">
                    <select
                      name="sampul_huruf"
                      value={sampul.huruf}
                      onChange={ubahSampul("huruf")}
                      className={KOLOM}
                    >
                      <Opsi
                        isi={Object.fromEntries(
                          Object.entries(HURUF).map(([k, v]) => [k, v[0]]),
                        )}
                      />
                    </select>
                  </Kolom>
                  <Kolom label="Warna tulisan">
                    <input
                      name="sampul_warna"
                      type="color"
                      value={sampul.warna}
                      onChange={ubahSampul("warna")}
                      className={`${KOLOM} p-1`}
                    />
                  </Kolom>
                  <Kolom label="Letak nama">
                    <select
                      name="sampul_posisi"
                      value={sampul.posisi}
                      onChange={ubahSampul("posisi")}
                      className={KOLOM}
                    >
                      <Opsi isi={POSISI} />
                    </select>
                  </Kolom>
                  <Kolom label="Foto pasangan">
                    <select
                      name="sampul_bingkai"
                      value={sampul.bingkai}
                      onChange={ubahSampul("bingkai")}
                      className={KOLOM}
                    >
                      <Opsi isi={BINGKAI} />
                    </select>
                  </Kolom>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-7 grid gap-x-5 gap-y-4 border-t border-garis pt-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <p className="mb-1.5 font-semibold">Foto contoh</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <PilihFoto
                ada={foto.berkas}
                label="foto contoh"
                onKabar={setKabar}
                onPilih={(baru) => setFoto((lama) => ({ ...lama, ...baru }))}
              />
              {foto.berkas && (
                <button
                  type="button"
                  onClick={() => setFoto({ berkas: "", tampil: "", y: 30 })}
                  className={gayaTombol("teks")}
                >
                  Hapus foto
                </button>
              )}
            </div>
            <p className="mt-1.5 text-sm text-redup">
              Tampil di katalog dan demo. Pakai foto yang sudah diizinkan
              orangnya.
            </p>
            {foto.berkas && (
              <label className="mt-2 block max-w-80 text-sm">
                Geser foto naik turun
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={foto.y}
                  onChange={(e) =>
                    setFoto((lama) => ({ ...lama, y: Number(e.target.value) }))
                  }
                  className="h-9 w-full accent-ceri"
                />
              </label>
            )}
          </div>
          <p
            role="status"
            className="font-semibold text-ceri empty:hidden sm:col-span-2"
          >
            {kabar}
          </p>
          <details className="border-y border-garis py-3 sm:col-span-2">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold">
              Foto demo mempelai dan galeri
            </summary>
            <p className="mb-4 text-sm text-redup">
              Mengganti foto di demo template ini. Kalau dikosongkan, demo
              memakai foto bawaan desainnya.
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[
                ["wanita", "Mempelai wanita"],
                ["pria", "Mempelai pria"],
              ].map(([slot, label]) => (
                <KotakFoto
                  key={slot}
                  label={label}
                  foto={demo[slot]}
                  alamat={alamatDemo}
                  onKabar={setKabar}
                  onGanti={(f, tampil) => {
                    catatFoto(f, tampil);
                    setDemo((lama) => ({ ...lama, [slot]: f }));
                  }}
                />
              ))}
              {[...demo.galeri, null].slice(0, 5).map((f, i) => (
                <KotakFoto
                  key={f?.url ?? `kosong-${i}`}
                  label={`Galeri ${i + 1}`}
                  foto={f}
                  alamat={alamatDemo}
                  onKabar={setKabar}
                  onGanti={(ganti, tampil) => {
                    catatFoto(ganti, tampil);
                    setDemo((lama) => {
                      const galeri = [...lama.galeri];
                      if (ganti) galeri[i] = ganti;
                      else galeri.splice(i, 1);
                      return { ...lama, galeri };
                    });
                  }}
                />
              ))}
            </div>
          </details>
          <Kolom label="Warna utama" ket="Latar isi undangan.">
            <input
              name="gelap"
              type="color"
              value={gelap}
              onChange={(e) => setGelap(e.target.value)}
              className={`${KOLOM} p-1`}
            />
          </Kolom>
          <Kolom label="Warna aksen" ket="Nama, tombol, dan bagian terang.">
            <input
              name="aksen"
              type="color"
              value={aksen}
              onChange={(e) => setAksen(e.target.value)}
              className={`${KOLOM} p-1`}
            />
          </Kolom>
          <p
            className="rounded px-4 py-3 text-center text-lg font-bold sm:col-span-2"
            style={{ backgroundColor: gelap, color: aksen }}
          >
            Contoh nama di isi undangan
          </p>
          <Kolom label="Cerita template" className="sm:col-span-2">
            <textarea
              name="cerita"
              rows={3}
              maxLength={600}
              defaultValue={tema.cerita}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Cocok untuk" className="sm:col-span-2">
            <input
              name="cocok"
              maxLength={300}
              defaultValue={tema.cocok}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Asal adat" ket="Kosongkan kalau bukan tema adat.">
            <input
              name="asal"
              maxLength={60}
              defaultValue={tema.asal}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Urutan" ket="Angka kecil tampil lebih dulu.">
            <input
              name="urutan"
              type="number"
              min={0}
              max={9999}
              defaultValue={tema.urutan ?? 100}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Lagu demo" className="sm:col-span-2">
            <PilihLagu
              lagu={lagu}
              name="lagu_id"
              defaultValue={tema.lagu_id ?? ""}
            />
          </Kolom>
        </div>
      </FormAksi>
    </Jendela>
  );
}
