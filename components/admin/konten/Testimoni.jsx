"use client";

import { ImageUp } from "lucide-react";
import { useEffect, useState } from "react";
import { UKURAN, WARNA, gambarTestimoni } from "@/lib/feed";
import { siapkanFoto } from "@/lib/foto";
import { Centang, Kolom } from "../Formulir";
import { KOLOM, gayaTombol } from "../gaya";
import Kanvas, { TombolHasil } from "./Kanvas";
import Pilihan, { Geser } from "./Pilihan";

const JENIS = { chat: "Tangkapan layar chat", kutipan: "Tulis kutipannya" };
const namaDari = (isi) =>
  Object.fromEntries(Object.entries(isi).map(([id, x]) => [id, x.nama]));

// Tangkapan layarnya hanya dipakai di browser ini, tidak diunggah ke mana pun
export default function Testimoni({ instagram }) {
  const [d, setD] = useState({
    ukuran: "feed",
    warna: "ceri",
    jenis: "chat",
    foto: "",
    potongAtas: 0,
    potongBawah: 0,
    teks: "",
    nama: "",
  });
  const [boleh, setBoleh] = useState(false);
  const [galat, setGalat] = useState("");
  const [kanvas, setKanvas] = useState(null);
  const ubah = (baru) => setD((lama) => ({ ...lama, ...baru }));
  const terisi = d.jenis === "chat" ? Boolean(d.foto) : Boolean(d.teks.trim());

  useEffect(() => {
    if (d.foto) return () => URL.revokeObjectURL(d.foto);
  }, [d.foto]);

  const pilih = async (e) => {
    const [berkas] = e.target.files;
    e.target.value = "";
    if (!berkas) return;
    setGalat("");
    try {
      const { url } = await siapkanFoto(berkas);
      setBoleh(false);
      ubah({ foto: url, potongAtas: 0, potongBawah: 0 });
    } catch (x) {
      setGalat(x.message);
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
      <Kanvas
        gambar={gambarTestimoni}
        data={{ ...d, instagram }}
        onJadi={setKanvas}
        label="Gambar testimoni"
        kelas="w-full max-w-md self-start rounded-lg max-md:mx-auto max-md:max-w-72"
      />
      <div className="flex min-w-0 flex-col gap-6">
        <Pilihan
          label="Isi"
          isi={JENIS}
          nilai={d.jenis}
          onPilih={(jenis) => {
            setBoleh(false);
            ubah({ jenis });
          }}
        />
        {d.jenis === "chat" ? (
          <>
            <div>
              <label
                className={`gap-2 has-focus-visible:outline-3 has-focus-visible:outline-ceri ${gayaTombol("garis")}`}
              >
                <ImageUp aria-hidden="true" size={20} />
                {d.foto ? "Ganti gambar" : "Pilih tangkapan layar"}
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
            {d.foto && (
              <div>
                <Geser
                  label="Potong bagian atas"
                  maks={45}
                  nilai={d.potongAtas}
                  onUbah={(potongAtas) => ubah({ potongAtas })}
                />
                <Geser
                  label="Potong bagian bawah"
                  maks={45}
                  nilai={d.potongBawah}
                  onUbah={(potongBawah) => ubah({ potongBawah })}
                />
                <p className="text-sm text-redup">
                  Potong sampai nomor WhatsApp dan papan ketiknya tidak
                  terlihat.
                </p>
              </div>
            )}
          </>
        ) : (
          <>
            <Kolom
              label="Kata pelanggan"
              ket="Salin persis dari chat pelanggan."
            >
              <textarea
                rows={5}
                maxLength={320}
                value={d.teks}
                onChange={(e) => ubah({ teks: e.target.value })}
                className={KOLOM}
              />
            </Kolom>
            <Kolom label="Nama" ket="Boleh dikosongkan.">
              <input
                maxLength={40}
                autoComplete="off"
                value={d.nama}
                onChange={(e) => ubah({ nama: e.target.value })}
                className={KOLOM}
              />
            </Kolom>
          </>
        )}
        <Pilihan
          label="Ukuran"
          isi={namaDari(UKURAN)}
          nilai={d.ukuran}
          onPilih={(ukuran) => ubah({ ukuran })}
        />
        <Pilihan
          label="Warna"
          isi={namaDari(WARNA)}
          nilai={d.warna}
          onPilih={(warna) => ubah({ warna })}
        />
        <Centang
          label="Pelanggannya sudah mengizinkan"
          checked={boleh}
          onChange={(e) => setBoleh(e.target.checked)}
        />
        <TombolHasil
          kanvas={kanvas}
          terkunci={!terisi || !boleh}
          nama={`Reka testimoni ${d.ukuran}.jpg`}
        />
      </div>
    </div>
  );
}
