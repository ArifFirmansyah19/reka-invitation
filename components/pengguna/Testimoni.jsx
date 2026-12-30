"use client";

import { ImageUp, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Centang, FormAksi, TombolAksi } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import Kanvas, { TombolHasil } from "@/components/admin/konten/Kanvas";
import { unggah } from "@/components/admin/unggah";
import { gambarCerita } from "@/lib/feed";
import { siapkanFoto } from "@/lib/foto";
import { hapusTestimoniSaya, kirimTestimoni } from "./aksi";

const KATA = ["", "Kurang", "Lumayan", "Cukup", "Suka", "Suka sekali"];
const MAKS = 280;

const KABAR = {
  menunggu: "Testimonimu sudah terkirim dan sedang dicek admin. Terima kasih!",
  tampil:
    "Testimonimu tampil di website Reka. Terima kasih! Kalau diubah, admin mengeceknya lagi.",
  tolak: "Testimonimu sudah diterima admin. Terima kasih!",
};

function PilihBintang({ nilai, onPilih }) {
  const [dekat, setDekat] = useState(0);
  const menyala = dekat || nilai;
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">Beri bintang</legend>
      <div className="flex items-center">
        <div className="-ml-1.5 flex" onPointerLeave={() => setDekat(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <label
              key={i}
              onPointerEnter={(e) => e.pointerType === "mouse" && setDekat(i)}
              className="grid size-12 cursor-pointer place-items-center rounded-full has-focus-visible:outline-3 has-focus-visible:outline-ceri"
            >
              <input
                type="radio"
                name="rating"
                value={i}
                required
                checked={nilai === i}
                onChange={() => onPilih(i)}
                aria-label={`${i} bintang, ${KATA[i]}`}
                className="sr-only"
              />
              <Star
                aria-hidden="true"
                size={36}
                strokeWidth={1.7}
                className={`transition-transform duration-200 ${i <= menyala ? "scale-105 fill-kuning text-kuning-tua/60" : "fill-white text-tepi"}`}
              />
            </label>
          ))}
        </div>
        <span className="ml-2 font-semibold">{KATA[menyala]}</span>
      </div>
    </fieldset>
  );
}

// Foto, bintang, dan cerita pelanggan. Gambar berlogo Reka langsung terlihat
// sambil diisi, dan boleh diunduh pelanggannya juga.
export default function Testimoni({ id, pasangan, awal, instagram }) {
  const [foto, setFoto] = useState(
    awal?.foto ? { url: awal.alamat, berkas: awal.foto } : null,
  );
  const [rating, setRating] = useState(awal?.rating ?? 0);
  const [teks, setTeks] = useState(awal?.isi ?? "");
  const [gambarTeks, setGambarTeks] = useState(teks);
  const [galat, setGalat] = useState("");
  const [kanvas, setKanvas] = useState(null);
  const kotak = useRef(null);

  // Gambarnya menyusul begitu berhenti mengetik, supaya HP tidak berat
  useEffect(() => {
    const jam = setTimeout(() => setGambarTeks(teks), 350);
    return () => clearTimeout(jam);
  }, [teks]);
  const alamat = foto?.url;
  useEffect(() => {
    if (alamat?.startsWith("blob:")) return () => URL.revokeObjectURL(alamat);
  }, [alamat]);

  const pilih = async (e) => {
    const [berkas] = e.target.files;
    e.target.value = "";
    if (!berkas) return;
    setGalat("");
    try {
      const { url } = await siapkanFoto(berkas);
      setFoto({ url });
    } catch (x) {
      setGalat(x.message);
    }
  };
  // Fotonya baru diunggah saat dikirim, jadi yang batal tidak menumpuk
  const kirim = async (lama, isi) => {
    if (!foto) {
      setGalat("Pilih satu foto terbaikmu dulu.");
      kotak.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return null;
    }
    let berkas = foto.berkas;
    if (!berkas)
      try {
        const isiFoto = await fetch(foto.url).then((r) => r.blob());
        berkas = await unggah("testimoni", isiFoto);
        setFoto((f) => (f.url === foto.url ? { ...f, berkas } : f));
      } catch (x) {
        return { galat: x.message };
      }
    isi.set("foto", berkas);
    return kirimTestimoni(lama, isi);
  };

  return (
    <div className="grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
      <div className="min-w-0">
        {awal && (
          <p className="mb-5 rounded-2xl bg-hijau-muda px-4 py-3 font-semibold text-hijau-gelap">
            {KABAR[awal.status]}
          </p>
        )}
        <div className="rounded-2xl bg-white p-5 lg:border lg:border-garis lg:p-7">
          <FormAksi
            aksi={kirim}
            tombol={awal ? "Kirim perubahan" : "Kirim testimoni"}
          >
            <input type="hidden" name="id" value={id} />
            <div className="grid gap-6">
              <div>
                <p ref={kotak} className="mb-2 font-semibold">
                  Foto terbaikmu
                </p>
                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border-[1.5px] border-dashed border-tepi p-3 transition-colors hover:bg-kabut has-focus-visible:outline-3 has-focus-visible:outline-ceri`}
                >
                  {foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={foto.url}
                      alt=""
                      className="h-24 w-20 rounded-xl object-cover"
                    />
                  ) : (
                    <span className="grid h-24 w-20 place-items-center rounded-xl bg-ceri-muda text-ceri">
                      <ImageUp aria-hidden="true" size={28} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">
                      {foto ? "Ganti foto" : "Pilih foto"}
                    </span>
                    <span className="block text-sm text-redup">
                      Paling bagus foto berdua yang tegak
                    </span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={pilih}
                    className="sr-only"
                  />
                </label>
                <p
                  role="alert"
                  className="mt-2 font-semibold text-ceri empty:hidden"
                >
                  {galat}
                </p>
              </div>
              <PilihBintang nilai={rating} onPilih={setRating} />
              <label className="flex flex-col gap-1.5">
                <span className="flex justify-between gap-4">
                  <span className="font-semibold">Ceritamu</span>
                  <span className="text-sm text-redup">
                    {teks.length}/{MAKS}
                  </span>
                </span>
                <textarea
                  name="isi"
                  required
                  minLength={10}
                  maxLength={MAKS}
                  rows={5}
                  value={teks}
                  onChange={(e) => setTeks(e.target.value)}
                  placeholder="Bagian mana yang paling kamu suka?"
                  className={KOLOM}
                />
              </label>
              <Centang
                nama="boleh_ig"
                label="Boleh diposting di Instagram Reka"
                defaultChecked={awal?.boleh_ig}
              />
            </div>
            <p className="mt-2 text-sm text-pretty text-redup">
              Setelah dicek admin, foto, nama panggilan, dan ceritamu bisa
              tampil di website Reka.
            </p>
          </FormAksi>
        </div>
        {awal && (
          <div className="mt-5">
            <TombolAksi
              aksi={hapusTestimoniSaya}
              data={{ id }}
              gaya="teks"
              yakin="Hapus testimoni dan fotonya? Tidak bisa dikembalikan."
            >
              Hapus testimoni
            </TombolAksi>
          </div>
        )}
      </div>
      <section aria-labelledby="judul-gambar">
        <h2
          id="judul-gambar"
          className="mb-3 text-xl font-bold tracking-[-0.02em]"
        >
          Jadinya seperti ini
        </h2>
        <Kanvas
          gambar={gambarCerita}
          data={{
            ukuran: "feed",
            foto: foto?.url,
            rating: rating || 5,
            teks: gambarTeks.trim() || "Ceritamu muncul di sini.",
            nama: pasangan,
            instagram,
          }}
          onJadi={setKanvas}
          label="Gambar testimonimu"
          kelas="rounded-2xl max-lg:mx-auto max-lg:max-w-80"
        />
        {foto && teks.trim().length >= 10 && (
          <div className="mt-4 max-lg:mx-auto max-lg:max-w-80">
            <TombolHasil
              kanvas={kanvas}
              nama={`Reka ${pasangan.replace("&", "dan")}.jpg`}
            />
          </div>
        )}
      </section>
    </div>
  );
}
