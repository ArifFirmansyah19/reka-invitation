"use client";

import { ImagePlus, Undo2 } from "lucide-react";
import { useEffect, useState } from "react";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { bacaWarnaFoto, saranWarna } from "@/lib/saranWarna";

const sama = (a, b) =>
  a.length === b.length && a.every((w, i) => w === b[i]?.toUpperCase());

// Sistem memilihkan perpaduan warna dari foto dekorasi. Belum ada fotonya
// berarti dari warna temanya. Hasilnya langsung dipakai dan tetap bisa diubah.
export default function SaranWarna({ warna, warnaTema, onPakai }) {
  const [foto, setFoto] = useState(null);
  const [membaca, setMembaca] = useState(false);
  const [galat, setGalat] = useState("");
  const [sebelum, setSebelum] = useState(null);

  const url = foto?.url;
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  const dasar = foto?.warna ?? warnaTema;
  const saran = dasar?.length ? saranWarna(dasar) : [];

  const pakai = (baru) => {
    // Warna yang dipilih sendiri bisa dikembalikan
    if (warna.length && !saran.some((s) => sama(s.warna, warna)))
      setSebelum(warna);
    onPakai(baru);
  };
  const pilihFoto = async (e) => {
    const berkas = e.target.files[0];
    e.target.value = "";
    if (!berkas) return;
    setGalat("");
    setMembaca(true);
    try {
      const terbaca = await bacaWarnaFoto(berkas);
      setFoto({ url: URL.createObjectURL(berkas), warna: terbaca });
      pakai(saranWarna(terbaca)[0].warna);
    } catch (g) {
      setGalat(g.message);
    }
    setMembaca(false);
  };

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-4">
        {foto && (
          <div
            role="img"
            aria-label="Foto contohmu"
            className="size-21 shrink-0 rounded-xl border border-garis bg-cover bg-center"
            style={{ backgroundImage: `url("${foto.url}")` }}
          />
        )}
        <div className="min-w-0">
          <label
            className={`has-focus-visible:outline-3 has-focus-visible:outline-ceri ${gayaTombol(foto ? "garis" : "utama")} ${membaca ? "pointer-events-none opacity-60" : ""}`}
          >
            <ImagePlus aria-hidden="true" size={20} />
            {membaca
              ? "Membaca warnanya"
              : foto
                ? "Ganti foto"
                : "Pilihkan dari foto"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={membaca}
              onChange={pilihFoto}
            />
          </label>
          {foto ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="text-sm text-redup">Terbaca</span>
              <ul aria-label="Warna di fotomu" className="flex gap-1.5">
                {foto.warna.map((w) => (
                  <li
                    key={w}
                    className="size-6 rounded-full border border-black/12"
                    style={{ backgroundColor: w }}
                  />
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-2 text-sm text-redup">
              Foto dekorasi, bunga, atau apa saja. Fotonya hanya dibaca
              warnanya, tidak disimpan.
            </p>
          )}
        </div>
      </div>
      <p role="alert" className="font-semibold text-ceri empty:hidden">
        {galat}
      </p>
      {saran.length > 0 && (
        <div>
          <p className="mb-2 font-semibold">
            {foto ? "Cocok dengan fotomu" : "Cocok dengan temamu"}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {saran.map((s) => {
              const aktif = sama(s.warna, warna);
              return (
                <button
                  key={s.nama}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => pakai(s.warna)}
                  className={`cursor-pointer overflow-hidden rounded-xl border-2 bg-white text-left ${aktif ? "border-tinta" : "border-garis hover:border-tepi"} ${FOKUS}`}
                >
                  <span className="flex h-14">
                    {s.warna.map((w, i) => (
                      <span
                        key={i}
                        className="flex-1"
                        style={{ backgroundColor: w }}
                      />
                    ))}
                  </span>
                  <span
                    className={`block px-3 py-2 text-sm ${aktif ? "font-extrabold" : "font-semibold"}`}
                  >
                    {s.nama}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {sebelum && !sama(sebelum, warna) && (
        <button
          type="button"
          onClick={() => {
            onPakai(sebelum);
            setSebelum(null);
          }}
          className={`justify-self-start ${gayaTombol("teks")}`}
        >
          <Undo2 aria-hidden="true" size={18} />
          Kembalikan warna sebelumnya
        </button>
      )}
    </div>
  );
}
