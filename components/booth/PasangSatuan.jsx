"use client";

import { Play, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Jendela, TombolAksi } from "@/components/admin/Formulir";
import { gayaTombol } from "@/components/admin/gaya";
import { FOKUS } from "@/components/landing/gaya";
import { rupiah } from "@/lib/paket";
import { TAMBAHAN, sesudahPasang } from "@/lib/tambahan";
import {
  LEBAR_MAKS,
  LEBAR_MIN,
  UKURAN_QR,
  jarakScan,
  lebarQr,
  tulisUkuran,
} from "@/lib/ukuranQr";
import KodeQr from "./KodeQr";
import TanyaDrive, { DriveTersambung } from "./TanyaDrive";
import { pesanTambahan } from "./aksi";

const TANYA = {
  suara: "Rekamannya mau disimpan di mana?",
  galeri: "Fotonya mau disimpan di mana?",
};

// Kode QR yang dipasang di tempat acara, dengan ukuran cetak yang bisa diatur
function PilihUkuran({ d, tautan, ukuran, onUbah }) {
  const sendiri = !UKURAN_QR[ukuran];
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_3fr] items-center gap-5">
      <div className="mx-auto flex aspect-[1/1.414] w-full max-w-44 flex-col items-center justify-between rounded-lg bg-hijau-muda px-2 py-[9%] text-center shadow-[0_10px_28px_rgb(22_50_31/0.18)]">
        <p className="text-sm leading-none font-extrabold tracking-[-0.03em]">
          Kirim fotomu
        </p>
        <KodeQr
          tautan={tautan}
          label={`Kode QR GaleryManten ${d.pasangan}`}
          className="w-[72%] rounded-md"
        />
        <p className="font-[family-name:var(--font-gloock)] text-sm leading-tight wrap-anywhere text-hijau-tua">
          {d.pasangan}
        </p>
      </div>
      <fieldset className="min-w-0">
        <legend className="mb-2 font-semibold">Mau dipasang di mana?</legend>
        <div className="grid gap-2">
          {[
            ...Object.entries(UKURAN_QR).map(([id, u]) => [id, u.nama]),
            [sendiri ? ukuran : "c30", "Ukuran sendiri"],
          ].map(([id, nama]) => (
            <label
              key={nama}
              className="flex min-h-12 cursor-pointer flex-col justify-center rounded-xl border-[1.5px] border-garis px-3 py-1.5 leading-snug has-checked:border-ceri has-checked:bg-ceri-muda has-focus-visible:outline-3 has-focus-visible:outline-ceri"
            >
              <input
                type="radio"
                name="ukuran"
                checked={ukuran === id}
                onChange={() => onUbah(id)}
                className="sr-only"
              />
              <span className="font-bold">{nama}</span>
              <span className="text-sm text-redup">{tulisUkuran(id)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {sendiri && (
        <label className="col-span-2 grid gap-1">
          <span className="flex justify-between gap-4 font-semibold">
            Lebar <span className="tabular-nums">{lebarQr(ukuran)} cm</span>
          </span>
          <input
            type="range"
            min={LEBAR_MIN}
            max={LEBAR_MAKS}
            value={lebarQr(ukuran)}
            onChange={(e) => onUbah(`c${e.target.value}`)}
            className={`h-11 w-full cursor-pointer accent-ceri ${FOKUS}`}
          />
        </label>
      )}
      <p className="col-span-2 text-sm text-redup">
        Enak discan dari jarak sekitar {jarakScan(ukuran)}. Ukurannya masih bisa
        diganti waktu mencetak.
      </p>
    </div>
  );
}

// Memasang RekaVoice atau GaleryManten. Tidak ada data yang perlu diisi, cukup
// tempat menyimpannya. tautan: isi kode QR GaleryManten.
export default function PasangSatuan({ d, untuk, asal, tautan }) {
  const router = useRouter();
  const { nama } = TAMBAHAN[untuk];
  const [buka, setBuka] = useState(true);
  const [nanti, setNanti] = useState(false);
  const [ukuran, setUkuran] = useState(d.ukuran ?? "A5");
  const { tersambung } = d.drive;
  // Yang undangannya sudah dibayar harus menyambungkan Drive sebelum membayar
  const bolehNanti = !d.induk_lunas;
  const bertanya = !tersambung && !nanti;
  const coba = (
    <Link href={`/pratinjau/${d.id}/${untuk}`} className={gayaTombol("garis")}>
      <Play aria-hidden="true" size={18} />
      Coba dulu
    </Link>
  );
  return (
    <div className="rounded-2xl bg-white p-5 lg:max-w-3xl lg:rounded lg:border lg:border-garis lg:p-6">
      <h2 className="text-xl font-bold tracking-[-0.02em]">
        Tambahkan ke undangan {d.pasangan}
      </h2>
      <p className="mt-1 mb-4 max-w-[56ch] text-redup">
        Tidak ada yang perlu diisi. Cukup pilih tempat menyimpannya.
      </p>
      <div className="flex flex-wrap gap-3 max-sm:*:w-full">
        <button
          type="button"
          onClick={() => setBuka(true)}
          className={gayaTombol("utama")}
        >
          <Plus aria-hidden="true" size={20} strokeWidth={2.6} />
          Tambahkan {nama}
        </button>
        {coba}
      </div>
      {buka && (
        <Jendela
          judul={
            bertanya
              ? TANYA[untuk]
              : untuk === "galeri"
                ? "Kode QR untuk tamumu"
                : "Tambahkan RekaVoice"
          }
          onTutup={() => setBuka(false)}
        >
          {bertanya ? (
            <TanyaDrive
              d={d}
              untuk={untuk}
              asal={asal}
              onNanti={bolehNanti ? () => setNanti(true) : null}
            />
          ) : (
            <>
              {untuk === "galeri" && (
                <div className="mb-5">
                  <PilihUkuran
                    d={d}
                    tautan={tautan}
                    ukuran={ukuran}
                    onUbah={setUkuran}
                  />
                </div>
              )}
              {tersambung ? (
                <DriveTersambung d={d} untuk={untuk} />
              ) : (
                <p className="rounded-2xl bg-kuning-muda p-4 text-kuning-tua">
                  Google Drive belum disambungkan. Bisa kapan saja sebelum
                  undanganmu tayang.
                </p>
              )}
              {untuk === "suara" && (
                <p className="mt-4 text-redup">
                  Tamu merekam ucapan paling lama satu menit. Tombolnya muncul
                  di bawah kolom ucapan.
                </p>
              )}
              <div className="mt-5 [&_button]:w-full [&_form]:w-full">
                <TombolAksi
                  aksi={async (lama, isi) => {
                    const hasil = await pesanTambahan(lama, isi);
                    if (hasil.pesan)
                      router.push(
                        sesudahPasang({ d, untuk, asal, tersambung }),
                      );
                    return hasil;
                  }}
                  data={{ id: d.id, untuk, ukuran }}
                  gaya="utama"
                >
                  Tambahkan ke undangan saya, {rupiah(d.harga)}
                </TombolAksi>
              </div>
            </>
          )}
          <div className="mt-2.5 *:w-full">{coba}</div>
        </Jendela>
      )}
    </div>
  );
}
