"use client";

import { Plus, Trash2 } from "lucide-react";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { SIARAN_MAKS, tempatSiaran } from "@/lib/siaran";
import { KOTAK } from "./Kartu";

const KOSONG = { url: "", nama: "" };

export default function Siaran({ daftar, onUbah }) {
  const isi = daftar.length ? daftar : [KOSONG];
  const banyak = isi.length > 1;
  const ganti = (i, baru) =>
    onUbah(isi.map((s, n) => (n === i ? { ...s, ...baru } : s)));
  return (
    <>
      <ul className="grid gap-4">
        {isi.map((s, i) => {
          const di = tempatSiaran(s.url);
          return (
            <li
              key={i}
              className={
                banyak
                  ? `grid gap-x-4 gap-y-3 sm:grid-cols-[1.6fr_1fr] ${KOTAK}`
                  : ""
              }
            >
              <Kolom
                label={banyak ? `Link siaran ${i + 1}` : "Link siaran"}
                ket={
                  di
                    ? `Dibuka di ${di}.`
                    : "YouTube, Instagram, TikTok, atau Zoom."
                }
              >
                <input
                  type="url"
                  maxLength={300}
                  pattern="https://.+"
                  value={s.url}
                  onChange={(e) => ganti(i, { url: e.target.value })}
                  placeholder="Contoh: https://www.youtube.com/live/abc123"
                  className={KOLOM}
                />
              </Kolom>
              {banyak && (
                <>
                  <Kolom label="Nama tombol" ket="Boleh dikosongkan.">
                    <input
                      maxLength={30}
                      autoComplete="off"
                      value={s.nama ?? ""}
                      onChange={(e) => ganti(i, { nama: e.target.value })}
                      placeholder="Contoh: Siaran akad"
                      className={KOLOM}
                    />
                  </Kolom>
                  <button
                    type="button"
                    onClick={() => onUbah(isi.filter((_, n) => n !== i))}
                    aria-label={`Hapus link siaran ${i + 1}`}
                    className={`${gayaTombol("teks")} justify-self-start`}
                  >
                    <Trash2 aria-hidden="true" size={17} />
                    Hapus
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {isi.length < SIARAN_MAKS && (
        <button
          type="button"
          onClick={() => onUbah([...isi, KOSONG])}
          className={`mt-4 max-sm:w-full ${gayaTombol("garis")}`}
        >
          <Plus aria-hidden="true" size={19} />
          Tambah link
        </button>
      )}
    </>
  );
}
