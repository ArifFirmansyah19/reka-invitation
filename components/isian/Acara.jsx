"use client";

import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import { Kolom } from "@/components/admin/Formulir";
import { KOLOM, gayaTombol } from "@/components/admin/gaya";
import { petaAman } from "@/lib/peta";
import { KOTAK } from "./Kartu";

const JENIS = ["Akad", "Resepsi", "Ngunduh Mantu"];
const MAKS = 4;
const jamIsian = (jam = "") => jam.replace(".", ":");

function KolomTempat({ isi, onUbah }) {
  const kolom = (nama) => ({
    value: isi[nama] ?? "",
    onChange: (e) => onUbah({ [nama]: e.target.value }),
    autoComplete: "off",
    className: KOLOM,
  });
  const salah = isi.peta?.trim() && !petaAman(isi.peta);
  return (
    <>
      <Kolom label="Nama tempat" className="col-span-2">
        <input
          maxLength={100}
          placeholder="Contoh: Gedung Serbaguna Melati"
          {...kolom("nama")}
        />
      </Kolom>
      <Kolom label="Alamat" className="col-span-2">
        <textarea
          rows={2}
          maxLength={200}
          placeholder="Contoh: Jl. Melati No. 10, Bungo, Jambi"
          {...kolom("alamat")}
        />
      </Kolom>
      <Kolom label="Link Google Maps" className="col-span-2">
        <input
          inputMode="url"
          maxLength={600}
          autoCapitalize="none"
          placeholder="Contoh: https://maps.app.goo.gl/abc123"
          {...kolom("peta")}
        />
        <span
          aria-live="polite"
          className={`text-sm ${salah ? "font-semibold text-ceri" : "text-redup"}`}
        >
          {salah
            ? "Ini bukan link Google Maps. Buka Maps, tekan Bagikan, lalu salin linknya."
            : "Boleh dikosongkan, nanti petanya dicari dari alamat."}
        </span>
      </Kolom>
    </>
  );
}

function SatuAcara({
  a,
  i,
  tanggal,
  zona,
  tempat,
  bisaHapus,
  onUbah,
  onZona,
  onTempat,
  onHapus,
}) {
  // Bawaannya punya hari dan tempat sendiri. Yang jamnya sudah tersimpan tanpa
  // hari dan tempat berarti memang sama dengan acara pertama.
  const [beda, setBeda] = useState(
    Boolean(a.tanggal || a.tempat || a.alamat || !a.mulai),
  );
  const jenis = JENIS.includes(a.nama) ? a.nama : "";
  return (
    <li className={KOTAK}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold">
          Acara {i + 1}
          {a.nama && `: ${a.nama}`}
        </h3>
        {bisaHapus && (
          <button
            type="button"
            onClick={onHapus}
            aria-label={`Hapus acara ${a.nama || i + 1}`}
            className={gayaTombol("teks")}
          >
            Hapus
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <Kolom label="Nama acara" className="col-span-2">
          <select
            value={jenis}
            onChange={(e) => onUbah({ nama: e.target.value })}
            className={KOLOM}
          >
            {JENIS.map((j) => (
              <option key={j}>{j}</option>
            ))}
            <option value="">Lainnya, isi sendiri</option>
          </select>
        </Kolom>
        {!jenis && (
          <Kolom label="Tulis nama acaranya" className="col-span-2">
            <input
              maxLength={40}
              autoComplete="off"
              value={a.nama}
              onChange={(e) => onUbah({ nama: e.target.value })}
              placeholder="Contoh: Pemberkatan"
              className={KOLOM}
            />
          </Kolom>
        )}
        {i === 0 && (
          <>
            <Kolom label="Tanggal" className="max-sm:col-span-2">
              <input
                name="tanggal"
                type="date"
                required
                defaultValue={tanggal}
                className={KOLOM}
              />
            </Kolom>
            <Kolom label="Zona waktu" className="max-sm:col-span-2">
              <select
                value={zona}
                onChange={(e) => onZona(e.target.value)}
                className={KOLOM}
              >
                {["WIB", "WITA", "WIT"].map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
            </Kolom>
          </>
        )}
        <Kolom label="Jam mulai">
          <input
            type="time"
            value={jamIsian(a.mulai)}
            onChange={(e) => onUbah({ mulai: e.target.value })}
            className={KOLOM}
          />
        </Kolom>
        <Kolom label="Jam selesai">
          <input
            type="time"
            value={jamIsian(a.selesai)}
            onChange={(e) => onUbah({ selesai: e.target.value })}
            className={KOLOM}
          />
        </Kolom>
        {!a.mulai && (
          <p className="col-span-2 -mt-2 text-sm text-redup">
            Isi jam mulainya, supaya acara ini tampil di undangan.
          </p>
        )}
        {i === 0 ? (
          <KolomTempat isi={tempat} onUbah={onTempat} />
        ) : (
          <>
            <label className="col-span-2 flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
              <input
                type="checkbox"
                checked={!beda}
                onChange={(e) => {
                  setBeda(!e.target.checked);
                  if (e.target.checked)
                    onUbah({ tanggal: "", tempat: "", alamat: "", peta: "" });
                }}
                className="size-5 shrink-0 accent-ceri"
              />
              Hari dan tempatnya sama dengan acara pertama
            </label>
            {beda && (
              <>
                <Kolom label="Tanggal" className="col-span-2">
                  <input
                    type="date"
                    value={a.tanggal ?? ""}
                    onChange={(e) => onUbah({ tanggal: e.target.value })}
                    className={KOLOM}
                  />
                </Kolom>
                <KolomTempat
                  isi={{ nama: a.tempat, alamat: a.alamat, peta: a.peta }}
                  onUbah={({ nama, ...lain }) =>
                    onUbah(nama === undefined ? lain : { tempat: nama })
                  }
                />
                <p className="col-span-2 -mt-1 text-sm text-redup">
                  Yang dikosongkan mengikuti acara pertama.
                </p>
              </>
            )}
          </>
        )}
      </div>
    </li>
  );
}

// Satu kotak satu acara. Tanggal dan tempat acara pertama menjadi tanggal dan
// tempat utama undangan.
export default function Acara({ tanggal, isi, setIsi }) {
  const ref = useRef(null);
  // Kunci tiap kotak, supaya kotaknya tidak tertukar saat ada yang dihapus
  const [kunci, setKunci] = useState(() => isi.acara.map((_, i) => i));
  const berikut = useRef(isi.acara.length);
  const ubah = (i, baru) =>
    setIsi((lama) => ({
      ...lama,
      acara: lama.acara.map((a, n) => (n === i ? { ...a, ...baru } : a)),
    }));
  const hapus = (i) => {
    setKunci((lama) => lama.filter((_, n) => n !== i));
    const pengganti = i === 0 && isi.acara[1];
    // Acara kedua naik jadi yang pertama, jadi hari dan tempatnya ikut naik
    if (pengganti?.tanggal) {
      const kolom = ref.current.querySelector('[name="tanggal"]');
      // Lewat pengisi aslinya, supaya React menganggapnya diketik
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      ).set.call(kolom, pengganti.tanggal);
      kolom.dispatchEvent(new Event("input", { bubbles: true }));
    }
    setIsi((lama) => {
      const acara = lama.acara.filter((_, n) => n !== i);
      if (!pengganti) return { ...lama, acara };
      const { tanggal: _t, tempat, alamat, peta, ...sisa } = acara[0];
      return {
        ...lama,
        acara: [sisa, ...acara.slice(1)],
        tempat: tempat ? { nama: tempat, alamat, peta } : lama.tempat,
      };
    });
  };
  return (
    <div ref={ref}>
      <ul className="grid gap-4">
        {isi.acara.map((a, i) => (
          <SatuAcara
            // Kotak pertama memegang tanggal utama, jadi tidak pernah diganti
            key={i === 0 ? "pertama" : kunci[i]}
            a={a}
            i={i}
            tanggal={tanggal}
            zona={isi.zona}
            tempat={isi.tempat}
            bisaHapus={isi.acara.length > 1}
            onUbah={(baru) => ubah(i, baru)}
            onZona={(zona) => setIsi((lama) => ({ ...lama, zona }))}
            onTempat={(baru) =>
              setIsi((lama) => ({
                ...lama,
                tempat: { ...lama.tempat, ...baru },
              }))
            }
            onHapus={() => hapus(i)}
          />
        ))}
      </ul>
      {isi.acara.length < MAKS && (
        <button
          type="button"
          onClick={() => {
            setKunci((lama) => [...lama, berikut.current++]);
            setIsi((lama) => ({
              ...lama,
              acara: [
                ...lama.acara,
                {
                  nama:
                    JENIS.find((j) => !lama.acara.some((a) => a.nama === j)) ??
                    "",
                  mulai: "",
                  selesai: "",
                },
              ],
            }));
          }}
          className={`mt-4 max-sm:w-full ${gayaTombol("garis")}`}
        >
          <Plus aria-hidden="true" size={19} />
          Tambah acara
        </button>
      )}
    </div>
  );
}
