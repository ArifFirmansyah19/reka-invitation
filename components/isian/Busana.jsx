"use client";

import { ChevronDown, X } from "lucide-react";
import { useState } from "react";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import SaranWarna from "./SaranWarna";
import { WARNA_UMUM, cariWarna } from "@/lib/warna";

const MAKS = 5;

// Warnanya dipilihkan dari foto atau tema, lalu boleh diubah satu per satu:
// diketik namanya, ditekan dari yang umum, atau dipilih dari kotak warna
export default function Busana({ isi, warnaTema, onUbah }) {
  const [nama, setNama] = useState("");
  const { warna } = isi;
  const penuh = warna.length >= MAKS;
  const cocok = cariWarna(nama);
  const tambah = (kode) => {
    if (penuh || !kode || warna.includes(kode)) return;
    onUbah({ ...isi, warna: [...warna, kode] });
  };
  const masukkan = () => {
    if (!cocok) return;
    tambah(cocok);
    setNama("");
  };
  return (
    <div className="grid gap-5">
      <SaranWarna
        warna={warna}
        warnaTema={warnaTema}
        onPakai={(baru) => onUbah({ ...isi, warna: baru })}
      />
      {warna.length > 0 && (
        <div>
          <p className="mb-3 font-semibold">Yang tampil untuk tamu</p>
          <ul aria-label="Warna yang dipakai" className="flex flex-wrap gap-3">
            {warna.map((w, i) => (
              <li key={i} className="relative">
                <input
                  type="color"
                  aria-label={`Ubah warna ${i + 1}`}
                  value={w}
                  onChange={(e) =>
                    onUbah({
                      ...isi,
                      warna: warna.map((x, n) =>
                        n === i ? e.target.value : x,
                      ),
                    })
                  }
                  className={`size-15 cursor-pointer rounded-full border border-tepi bg-white p-1 [&::-moz-color-swatch]:rounded-full [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch-wrapper]:p-0 ${FOKUS}`}
                />
                <button
                  type="button"
                  aria-label={`Hapus warna ${i + 1}`}
                  onClick={() =>
                    onUbah({ ...isi, warna: warna.filter((_, n) => n !== i) })
                  }
                  className={`absolute -top-2 -right-2 grid size-8 cursor-pointer place-items-center rounded-full border border-garis bg-white ${FOKUS}`}
                >
                  <X aria-hidden="true" size={15} strokeWidth={2.6} />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 text-sm text-redup">
            Tekan warnanya untuk mengubah.
          </p>
        </div>
      )}
      {penuh ? (
        <p className="text-redup">Paling banyak {MAKS} warna.</p>
      ) : (
        <details className="group">
          <summary
            className={`list-none [&::-webkit-details-marker]:hidden ${gayaTombol("teks")}`}
          >
            Tambah warna sendiri
            <ChevronDown
              aria-hidden="true"
              size={18}
              className="transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="mt-4 grid gap-4">
            <div>
              <label
                htmlFor="nama-warna"
                className="mb-1.5 block font-semibold"
              >
                Ketik nama warnanya
              </label>
              <div className="flex gap-2">
                <span className="relative min-w-0 flex-1">
                  <span
                    aria-hidden="true"
                    className={`absolute top-1/2 left-3 size-7 -translate-y-1/2 rounded-full border ${cocok ? "border-black/15" : "border-dashed border-tepi"}`}
                    style={{ backgroundColor: cocok ?? "transparent" }}
                  />
                  <input
                    id="nama-warna"
                    maxLength={40}
                    autoComplete="off"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter") return;
                      e.preventDefault();
                      masukkan();
                    }}
                    placeholder="Contoh: hijau sage"
                    className={`${KOLOM} pl-13!`}
                  />
                </span>
                <button
                  type="button"
                  disabled={!cocok}
                  onClick={masukkan}
                  className={`px-5! ${gayaTombol("garis")}`}
                >
                  Tambah
                </button>
              </div>
              <p aria-live="polite" className="mt-1.5 text-sm text-redup">
                {nama.trim().length > 2 && !cocok
                  ? "Warna ini belum dikenal. Pilih lewat kotak warna di bawah."
                  : "Warnanya menyesuaikan sendiri."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {WARNA_UMUM.filter((n) => !warna.includes(cariWarna(n))).map(
                (n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => tambah(cariWarna(n))}
                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-garis bg-white pr-4 pl-2 font-semibold hover:border-tepi active:bg-kabut ${FOKUS}`}
                  >
                    <span
                      aria-hidden="true"
                      className="size-7 rounded-full border border-black/12"
                      style={{ backgroundColor: cariWarna(n) }}
                    />
                    {n}
                  </button>
                ),
              )}
              <label
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-garis bg-white pr-4 pl-2 font-semibold hover:border-tepi has-focus-visible:outline-3 has-focus-visible:outline-ceri`}
              >
                <input
                  type="color"
                  value="#C9B98A"
                  onChange={(e) => {
                    // Kotaknya mengirim banyak warna selama digeser, jadi yang
                    // terakhir menggantikan yang baru saja masuk
                    const kode = e.target.value.toUpperCase();
                    const lanjut = e.target.dataset.ke;
                    if (lanjut === undefined) {
                      e.target.dataset.ke = warna.length;
                      tambah(kode);
                    } else
                      onUbah({
                        ...isi,
                        warna: warna.map((x, n) => (n === +lanjut ? kode : x)),
                      });
                  }}
                  onBlur={(e) => delete e.target.dataset.ke}
                  className="size-7 cursor-pointer rounded-full border-0 bg-transparent p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch-wrapper]:p-0"
                />
                Pilih warna lain
              </label>
            </div>
          </div>
        </details>
      )}
      <Kolom label="Pesan untuk tamu">
        <input
          maxLength={160}
          value={isi.catatan ?? ""}
          onChange={(e) => onUbah({ ...isi, catatan: e.target.value })}
          placeholder="Contoh: Pakai yang nyaman, dengan warna senada ini."
          className={KOLOM}
        />
      </Kolom>
    </div>
  );
}
