"use client";

import { Download, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Angka, Kepala, Kosong } from "./Bagian";
import { FormAksi, Jendela, TombolAksi } from "./Formulir";
import { cadangkanSekarang, pulihkanCadangan, unduhCadangan } from "./aksi";
import { DAFTAR, gayaTombol } from "./gaya";

const JENIS = {
  harian: "Otomatis",
  manual: "Kamu buat sendiri",
  sebelum_pulih: "Sebelum pemulihan",
};
const MODE = [
  {
    id: "hilang",
    nama: "Kembalikan yang hilang",
    ket: "Untuk data yang terhapus. Data yang masih ada tidak disentuh.",
  },
  {
    id: "timpa",
    nama: "Kembalikan isinya juga",
    ket: "Untuk data yang telanjur salah diubah. Isinya kembali seperti di cadangan ini.",
  },
];

const ukuran = (b) =>
  b < 1024 * 1024
    ? `${Math.max(1, Math.round(b / 1024))} KB`
    : `${(b / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;

function Unduh({ c, utama = false }) {
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);
  return (
    <>
      <button
        type="button"
        disabled={sibuk}
        onClick={async () => {
          setSibuk(true);
          const hasil = await unduhCadangan(c.id).catch(() => ({}));
          setGalat(hasil.alamat ? "" : "Belum bisa diunduh. Coba lagi.");
          setSibuk(false);
          if (!hasil.alamat) return;
          const a = document.createElement("a");
          a.href = hasil.alamat;
          a.download = c.berkas;
          document.body.append(a);
          a.click();
          a.remove();
        }}
        className={gayaTombol(utama ? "garis" : "teks")}
      >
        <Download aria-hidden="true" size={18} />
        {utama ? "Unduh yang terbaru" : "Unduh"}
      </button>
      {galat && (
        <p role="status" className="font-semibold text-ceri">
          {galat}
        </p>
      )}
    </>
  );
}

function Pulihkan({ c, onTutup }) {
  const [mode, setMode] = useState("hilang");
  return (
    <Jendela judul="Pulihkan data" onTutup={onTutup}>
      <FormAksi aksi={pulihkanCadangan} tombol="Pulihkan">
        <input type="hidden" name="id" value={c.id} />
        <p>
          Memakai cadangan <strong>{c.waktu}</strong>, berisi{" "}
          {c.isi.pesanan ?? 0} pesanan dan {c.isi.undangan ?? 0} undangan.
        </p>
        <fieldset className="mt-5 grid gap-3">
          <legend className="sr-only">Cara memulihkan</legend>
          {MODE.map((m) => (
            <label
              key={m.id}
              className="flex cursor-pointer gap-3.5 rounded-xl border-[1.5px] border-garis p-4 has-checked:border-ceri has-checked:bg-ceri-muda has-focus-visible:outline-3 has-focus-visible:outline-ceri"
            >
              <input
                type="radio"
                name="mode"
                value={m.id}
                checked={mode === m.id}
                onChange={() => setMode(m.id)}
                className="mt-0.5 size-5 shrink-0 accent-ceri"
              />
              <span>
                <span className="block font-bold">{m.nama}</span>
                <span className="text-redup">{m.ket}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <p className="mt-5 text-redup">
          Data yang lebih baru dari cadangan ini tidak dihapus. Keadaan sekarang
          juga dicadangkan dulu, jadi pemulihannya bisa dibatalkan.
        </p>
      </FormAksi>
    </Jendela>
  );
}

export default function Cadangan({ daftar, terakhir, terlambat, diunduh }) {
  const [pulih, setPulih] = useState(null);
  const baru = daftar[0];
  return (
    <>
      <Kepala judul="Cadangan">
        Semua data dicadangkan otomatis tiap hari sekitar pukul 02.17. Kalau
        tidak ada yang berubah, berkasnya tidak ditambah.
      </Kepala>
      {terlambat && (
        <p className="mb-6 rounded-2xl bg-ceri-muda px-4 py-3 font-semibold text-ceri lg:rounded">
          Cadangan terakhir sudah lebih dari sehari. Tekan Cadangkan sekarang.
        </p>
      )}
      <section className="mb-8 max-lg:rounded-2xl max-lg:bg-white max-lg:p-5">
        <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
          <Angka nama="Terakhir dicadangkan">{terakhir ?? "Belum ada"}</Angka>
          <Angka nama="Terakhir diunduh">{diunduh ?? "Belum pernah"}</Angka>
        </dl>
        <div className="mt-6 flex flex-wrap items-start gap-3">
          <TombolAksi aksi={cadangkanSekarang} data={{}} gaya="utama">
            Cadangkan sekarang
          </TombolAksi>
          {baru && <Unduh c={baru} utama />}
        </div>
        <p className="mt-4 max-w-[62ch] text-pretty text-redup">
          Unduh seminggu sekali, lalu simpan di laptop atau Google Drive. Jadi
          datamu tetap ada walaupun akun Supabase-nya bermasalah. Berkasnya
          berisi data pelanggan, jangan dibagikan.
        </p>
      </section>
      <h2 className="mb-3 text-xl font-bold tracking-[-0.02em]">
        Daftar cadangan
      </h2>
      {daftar.length ? (
        <ul className={DAFTAR}>
          {daftar.map((c) => (
            <li
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-garis py-4"
            >
              <div className="min-w-0">
                <p className="font-bold">{c.waktu}</p>
                <p className="text-sm text-redup">
                  {JENIS[c.jenis]}, {c.isi.pesanan ?? 0} pesanan,{" "}
                  {c.isi.undangan ?? 0} undangan, {ukuran(c.ukuran)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Unduh c={c} />
                <button
                  type="button"
                  onClick={() => setPulih(c)}
                  className={gayaTombol("teks")}
                >
                  <RotateCcw aria-hidden="true" size={18} />
                  Pulihkan
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Kosong>Belum ada cadangan.</Kosong>
      )}
      <p className="mt-6 max-w-[62ch] text-pretty text-redup">
        Yang disimpan: 14 cadangan harian terakhir dan satu untuk tiap bulan
        selama setahun. Berkas foto, berkas lagu, dan kata sandi pelanggan tidak
        ikut di dalamnya.
      </p>
      {pulih && <Pulihkan c={pulih} onTutup={() => setPulih(null)} />}
    </>
  );
}
