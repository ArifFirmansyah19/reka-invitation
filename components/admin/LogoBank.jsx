"use client";

import { Plus, Search, Upload, X } from "lucide-react";
import { useState } from "react";
import { FOKUS } from "@/components/landing/gaya";
import { BANK, KELOMPOK_BANK } from "@/lib/bank";
import { Jendela, Kolom } from "./Formulir";
import { hapusBank, kembalikanBank, simpanLogoBank, tambahBank } from "./aksi";
import { KOLOM, gayaTombol } from "./gaya";
import { unggahLogo } from "./unggah";

const QRIS = { id: "qris", nama: "QRIS", jenis: "lain" };

// Menjalankan penyimpanan, lalu mengabarkan kalau gagal
function useSimpan() {
  const [proses, setProses] = useState(false);
  const [kabar, setKabar] = useState("");
  const jalankan = async (tugas) => {
    setProses(true);
    setKabar("");
    let beres = false;
    try {
      const hasil = await tugas();
      setKabar(hasil.galat ?? "");
      beres = !hasil.galat;
    } catch (galat) {
      setKabar(galat.message);
    }
    setProses(false);
    return beres;
  };
  return { proses, kabar, jalankan };
}

const Kabar = ({ children }) => (
  <p role="alert" className="text-sm font-semibold text-ceri empty:hidden">
    {children}
  </p>
);

function TambahBank({ awal, onTutup }) {
  const { proses, kabar, jalankan } = useSimpan();
  const [nama, setNama] = useState(awal);
  const [jenis, setJenis] = useState("umum");
  const [foto, setFoto] = useState(null);
  return (
    <Jendela judul="Tambah bank atau dompet" onTutup={onTutup}>
      <form
        className="grid gap-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const beres = await jalankan(async () =>
            tambahBank(nama, jenis, foto ? await unggahLogo(foto) : null),
          );
          if (beres) onTutup();
        }}
      >
        <Kolom label="Nama">
          <input
            required
            maxLength={40}
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Misalnya Bank Sejahtera"
            className={KOLOM}
          />
        </Kolom>
        <Kolom label="Kelompok">
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value)}
            className={KOLOM}
          >
            {KELOMPOK_BANK.map(([id, tulisan]) => (
              <option key={id} value={id}>
                {tulisan}
              </option>
            ))}
          </select>
        </Kolom>
        <Kolom
          label="Logo"
          ket="PNG, JPG, atau SVG. Boleh dikosongkan, nanti tampil namanya."
        >
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFoto(e.target.files[0] ?? null)}
            className={`${KOLOM} file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-kabut file:px-3 file:py-1.5 file:font-semibold`}
          />
        </Kolom>
        <Kabar>{kabar}</Kabar>
        <button
          type="submit"
          disabled={proses}
          className={`justify-self-start max-sm:w-full ${gayaTombol("utama")}`}
        >
          {proses ? "Menyimpan" : "Tambah ke daftar"}
        </button>
      </form>
    </Jendela>
  );
}

function HapusBank({ b, berkas, onTutup }) {
  const { proses, kabar, jalankan } = useSimpan();
  const kerjakan = async (tugas) => {
    if (await jalankan(tugas)) onTutup();
  };
  return (
    <Jendela judul={`Hapus ${b.nama}`} onTutup={onTutup}>
      <p className="max-w-[52ch]">
        {b.sendiri
          ? "Bank ini kamu tambahkan sendiri, jadi akan hilang seterusnya."
          : "Kalau dihapus dari daftar, pengantin tidak bisa memilihnya lagi. Kamu bisa mengembalikannya kapan saja di bagian bawah halaman ini."}{" "}
        Undangan yang sudah memakainya tetap menampilkan namanya.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 max-sm:flex-col">
        {b.id !== "qris" && (
          <button
            type="button"
            disabled={proses}
            onClick={() => kerjakan(() => hapusBank(b.id))}
            className={gayaTombol("utama")}
          >
            Hapus dari daftar
          </button>
        )}
        {berkas && (
          <button
            type="button"
            disabled={proses}
            onClick={() => kerjakan(() => simpanLogoBank(b.id, null))}
            className={gayaTombol("garis")}
          >
            Hapus logonya saja
          </button>
        )}
      </div>
      <div className="mt-3">
        <Kabar>{kabar}</Kabar>
      </div>
    </Jendela>
  );
}

function Satu({ b, berkas, alamat, onHapus }) {
  const { proses, kabar, jalankan } = useSimpan();
  return (
    <li className="relative">
      <label
        className={`grid h-22 cursor-pointer place-items-center rounded border bg-white px-7 py-3 text-center transition-colors focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-ceri hover:border-ceri max-lg:rounded-2xl ${berkas ? "border-garis" : "border-dashed border-tepi"} ${proses ? "opacity-50" : ""}`}
      >
        {berkas ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={alamat + berkas}
            alt={`Logo ${b.nama}`}
            className="max-h-12 max-w-full object-contain"
          />
        ) : (
          <span className="leading-tight wrap-anywhere">
            <span className="line-clamp-2 font-semibold">{b.nama}</span>
            <span className="mt-1 inline-flex items-center gap-1 text-sm text-ceri">
              <Upload aria-hidden="true" size={14} />
              {proses ? "Menyimpan" : "Unggah"}
            </span>
          </span>
        )}
        <span className="sr-only">
          {berkas ? "Ganti" : "Unggah"} logo {b.nama}
        </span>
        <input
          type="file"
          accept="image/*"
          disabled={proses}
          data-logo={b.id}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files[0];
            e.target.value = "";
            if (file)
              jalankan(async () =>
                simpanLogoBank(b.id, await unggahLogo(file)),
              );
          }}
        />
      </label>
      {(berkas || b.id !== "qris") && (
        <button
          type="button"
          disabled={proses}
          onClick={() => onHapus(b)}
          aria-label={`Hapus ${b.nama}`}
          className={`absolute top-0 right-0 text-redup ${gayaTombol("ikon")}`}
        >
          <X aria-hidden="true" size={16} />
        </button>
      )}
      <Kabar>{kabar}</Kabar>
    </li>
  );
}

function Terhapus({ b }) {
  const { proses, kabar, jalankan } = useSimpan();
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 border-b border-garis py-2">
      <span className="font-semibold">{b.nama}</span>
      <button
        type="button"
        disabled={proses}
        onClick={() => jalankan(() => kembalikanBank(b.id))}
        aria-label={`Kembalikan ${b.nama}`}
        className={gayaTombol("teks")}
      >
        Kembalikan
      </button>
      <Kabar>{kabar}</Kabar>
    </li>
  );
}

// Perubahan langsung tersimpan, terpisah dari formulir Pengaturan
export default function LogoBank({ logo, atur, alamat }) {
  const [cari, setCari] = useState("");
  const [tambah, setTambah] = useState(false);
  const [dihapus, setDihapus] = useState(null);
  const semua = [
    ...BANK.filter((b) => !atur.sembunyi.includes(b.id)),
    ...atur.tambah.map((b) => ({ ...b, sendiri: true })),
    QRIS,
  ];
  const kata = cari.trim().toLowerCase();
  const tampil = semua.filter(
    (b) => !kata || b.nama.toLowerCase().includes(kata) || b.pola?.test(cari),
  );
  const terhapus = BANK.filter((b) => atur.sembunyi.includes(b.id));
  return (
    <section className="mt-14 max-w-3xl border-t border-garis pt-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 className="text-xl font-bold tracking-[-0.02em]">
          Bank dan dompet digital
        </h2>
        <button
          type="button"
          onClick={() => setTambah(true)}
          className={gayaTombol("garis")}
        >
          <Plus aria-hidden="true" size={19} />
          Tambah bank
        </button>
      </div>
      <p className="mt-2 mb-5 max-w-[60ch] text-redup">
        Pilihan ini muncul saat pengantin mengisi rekening hadiah. Tekan
        kotaknya untuk mengganti logo, tekan silang untuk menghapus.
      </p>
      <p className="mb-3 font-semibold">
        {semua.filter((b) => logo[b.id]).length} dari {semua.length} sudah ada
        logonya
      </p>
      <label className="relative mb-6 block">
        <span className="sr-only">Cari bank atau dompet</span>
        <Search
          aria-hidden="true"
          size={19}
          className="absolute top-1/2 left-3.5 -translate-y-1/2 text-redup"
        />
        <input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari bank atau dompet"
          className={`${KOLOM} pl-11!`}
        />
      </label>
      {!tampil.length && (
        <p className="text-redup">
          Tidak ada yang cocok. Tekan Tambah bank untuk memasukkannya.
        </p>
      )}
      {KELOMPOK_BANK.map(([jenis, nama]) => {
        const isi = tampil.filter((b) => b.jenis === jenis);
        return (
          isi.length > 0 && (
            <div key={jenis} className="mb-7">
              <h3 className="mb-3 font-bold">{nama}</h3>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {isi.map((b) => (
                  <Satu
                    key={b.id}
                    b={b}
                    berkas={logo[b.id]}
                    alamat={alamat}
                    onHapus={setDihapus}
                  />
                ))}
              </ul>
            </div>
          )
        );
      })}
      {terhapus.length > 0 && (
        <details className="mt-8">
          <summary
            className={`flex min-h-12 cursor-pointer items-center font-bold ${FOKUS}`}
          >
            Dihapus dari daftar ({terhapus.length})
          </summary>
          <ul className="mt-2 border-t border-garis">
            {terhapus.map((b) => (
              <Terhapus key={b.id} b={b} />
            ))}
          </ul>
        </details>
      )}
      {tambah && (
        <TambahBank awal={cari.trim()} onTutup={() => setTambah(false)} />
      )}
      {dihapus && (
        <HapusBank
          b={dihapus}
          berkas={logo[dihapus.id]}
          onTutup={() => setDihapus(null)}
        />
      )}
    </section>
  );
}
