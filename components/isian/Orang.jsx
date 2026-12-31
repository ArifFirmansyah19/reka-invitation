"use client";

import { besarAwal, rapikanNama } from "@/lib/nama";
import { useState } from "react";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import {
  ORTU_KOSONG,
  URUTAN_ANAK,
  tulisKeluarga,
  uraiKeluarga,
} from "@/lib/keluarga";
import { bacaSosial, tautanSosial } from "@/lib/sosial";
import { KOTAK, Saklar } from "./Kartu";

const CONTOH = {
  wanita: {
    panggilan: "Naya",
    lengkap: "Naya Prameswari, S.Pd.",
    ig: "https://www.instagram.com/naya",
  },
  pria: {
    panggilan: "Raka",
    lengkap: "Raka Aditama, S.T.",
    ig: "https://www.instagram.com/raka",
  },
};
const ORTU = {
  ayah: { nama: "Nama ayah", contoh: "Surya", mendiang: "Almarhum" },
  ibu: { nama: "Nama ibu", contoh: "Ratna", mendiang: "Almarhumah" },
};

// Yang ditempel linknya, yang tampil di undangan nama akunnya
function KolomInstagram({ nilai, contoh, onUbah }) {
  const [tulisan, setTulisan] = useState(() =>
    tautanSosial("instagram", nilai ?? ""),
  );
  const nama = bacaSosial("instagram", tulisan);
  const salah = tulisan.trim() && (!nama || nama.startsWith("https"));
  return (
    <Kolom label="Link Instagram" className="sm:col-span-2">
      <input
        inputMode="url"
        maxLength={200}
        autoCapitalize="none"
        autoComplete="off"
        value={tulisan}
        onChange={(e) => {
          setTulisan(e.target.value);
          onUbah(e.target.value);
        }}
        placeholder={`Contoh: ${contoh}`}
        className={KOLOM}
      />
      <span
        aria-live="polite"
        className={`text-sm ${salah ? "font-semibold text-ceri" : "text-redup"}`}
      >
        {salah
          ? "Tempel link profilnya, bukan link postingan."
          : nama
            ? `Tampil sebagai @${nama}. Kalau ditekan, tamu ke Instagram-nya.`
            : "Boleh dikosongkan."}
      </span>
    </Kolom>
  );
}

function OrangTua({ siapa, isi, onUbah }) {
  const { nama, contoh, mendiang } = ORTU[siapa];
  const tampil = !isi.sembunyi;
  return (
    <div className={KOTAK}>
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold">{siapa === "ayah" ? "Ayah" : "Ibu"}</p>
        <Saklar
          nyala={tampil}
          label={`Tampilkan ${siapa}`}
          onGanti={(nyala) => onUbah({ ...isi, sembunyi: !nyala })}
        />
      </div>
      {tampil && (
        <div className="mt-3 grid gap-3">
          <Kolom label={nama}>
            <input
              maxLength={60}
              autoComplete="off"
              value={isi.nama ?? ""}
              onChange={(e) => onUbah({ ...isi, nama: e.target.value })}
              onBlur={rapikanNama((e) =>
                onUbah({ ...isi, nama: e.target.value }),
              )}
              placeholder={`Contoh: ${contoh}`}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Gelar di depan nama">
            <input
              maxLength={20}
              autoComplete="off"
              value={isi.gelar ?? ""}
              onChange={(e) => onUbah({ ...isi, gelar: e.target.value })}
              onBlur={rapikanNama((e) =>
                onUbah({ ...isi, gelar: e.target.value }),
              )}
              placeholder={
                siapa === "ayah"
                  ? "Contoh: H. atau Dr."
                  : "Contoh: Hj. atau dr."
              }
              className={KOLOM}
            />
          </Kolom>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input
              type="checkbox"
              checked={Boolean(isi.mendiang)}
              onChange={(e) => onUbah({ ...isi, mendiang: e.target.checked })}
              className="size-5 accent-ceri"
            />
            {mendiang}
          </label>
        </div>
      )}
    </div>
  );
}

// ortu: false berarti kalimatnya diketik sendiri. Belum ada: dibaca dari
// kalimat yang sudah tersimpan.
function Keluarga({ siapa, isi, onUbah }) {
  const terurai = isi.ortu ?? uraiKeluarga(isi.keluarga);
  const ganti = (ortu) =>
    onUbah({ ...isi, ortu, keluarga: tulisKeluarga(siapa, ortu) });
  const anak = siapa === "wanita" ? "Putri" : "Putra";
  if (!terurai)
    return (
      <div className="sm:col-span-2">
        <Kolom label="Kalimat keluarga">
          <textarea
            rows={2}
            maxLength={200}
            value={isi.keluarga ?? ""}
            onChange={(e) =>
              onUbah({ ...isi, ortu: false, keluarga: e.target.value })
            }
            placeholder={`Contoh: ${anak} kedua dari keluarga besar Bapak Surya`}
            className={KOLOM}
          />
        </Kolom>
        <button
          type="button"
          onClick={() => ganti(uraiKeluarga(isi.keluarga) ?? ORTU_KOSONG)}
          className={`mt-3 ${gayaTombol("teks")}`}
        >
          Isi lewat nama orang tua
        </button>
      </div>
    );
  const kalimat = tulisKeluarga(siapa, terurai);
  return (
    <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
      <Kolom label={`${anak} ke berapa`} className="sm:col-span-2">
        <select
          value={terurai.ke}
          onChange={(e) => ganti({ ...terurai, ke: e.target.value })}
          className={KOLOM}
        >
          <option value="">Tidak disebutkan</option>
          {URUTAN_ANAK.map((ke) => (
            <option key={ke} value={ke}>
              {anak} {ke}
            </option>
          ))}
        </select>
      </Kolom>
      {["ayah", "ibu"].map((o) => (
        <OrangTua
          key={o}
          siapa={o}
          isi={terurai[o]}
          onUbah={(baru) => ganti({ ...terurai, [o]: baru })}
        />
      ))}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:col-span-2">
        <p className="min-w-0 flex-1 basis-56 text-redup">
          {kalimat
            ? `Di undangan: ${kalimat}${kalimat.includes(" dari ") ? "" : ". Tambahkan nama orang tua supaya lebih lengkap."}`
            : "Isi salah satu nama, nanti kalimatnya tersusun sendiri."}
        </p>
        <button
          type="button"
          onClick={() => onUbah({ ...isi, ortu: false })}
          className={gayaTombol("teks")}
        >
          Tulis kalimat sendiri
        </button>
      </div>
    </div>
  );
}

export default function Orang({ siapa, panggilan, isi, onUbah }) {
  const contoh = CONTOH[siapa];
  return (
    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
      <Kolom label="Nama panggilan">
        <input
          name={siapa}
          required
          maxLength={20}
          autoComplete="off"
          defaultValue={panggilan}
          onBlur={(e) => {
            e.target.value = besarAwal(e.target.value);
          }}
          placeholder={`Contoh: ${contoh.panggilan}`}
          className={KOLOM}
        />
      </Kolom>
      <Kolom
        label="Nama lengkap dan gelar"
        ket="Gelarnya tampil lebih kecil di bawah nama."
      >
        <input
          maxLength={80}
          autoComplete="off"
          value={isi.lengkap ?? ""}
          onChange={(e) => onUbah({ ...isi, lengkap: e.target.value })}
          onBlur={rapikanNama((e) =>
            onUbah({ ...isi, lengkap: e.target.value }),
          )}
          placeholder={`Contoh: ${contoh.lengkap}`}
          className={KOLOM}
        />
      </Kolom>
      <Keluarga siapa={siapa} isi={isi} onUbah={onUbah} />
      <KolomInstagram
        nilai={isi.instagram}
        contoh={contoh.ig}
        onUbah={(instagram) => onUbah({ ...isi, instagram })}
      />
    </div>
  );
}
