"use client";

import { useState } from "react";
import { fiturPaket, rupiah } from "@/lib/paket";
import { Kepala } from "./Bagian";
import { Centang, FormAksi, Jendela, Kolom, TombolAksi } from "./Formulir";
import { KOLOM, gayaTombol } from "./gaya";
import { Dihapus } from "./Tema";
import { aturPaket, simpanPaket } from "./aksi";

const ANGKA = [
  ["batas_foto", "Jumlah foto galeri", 1, 60, 3],
  ["revisi", "Jatah revisi", 0, 50, 0],
  ["masa_aktif_bulan", "Masa tayang (bulan)", 1, 60, 3],
  ["urutan", "Urutan", 0, 9999, 100],
];
const PILIHAN = [
  ["musik_amplop", "Musik dan amplop digital"],
  ["dibuatkan_admin", "Bisa dibuatkan admin"],
  ["rekabooth", "RekaBooth"],
  ["utama", "Tandai sebagai paket andalan"],
];

function FormPaket({ paket, onTutup }) {
  return (
    <Jendela
      judul={paket.id ? `Ubah paket ${paket.nama}` : "Tambah paket"}
      onTutup={onTutup}
    >
      <FormAksi aksi={simpanPaket} tombol="Simpan paket" onBerhasil={onTutup}>
        <input type="hidden" name="id" value={paket.id ?? ""} />
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <Kolom label="Nama">
            <input
              name="nama"
              required
              maxLength={60}
              defaultValue={paket.nama}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Harga (rupiah)">
            <input
              name="harga"
              type="number"
              min={0}
              step={1}
              required
              defaultValue={paket.harga}
              placeholder="99000"
              className={KOLOM}
            />
          </Kolom>
          <Kolom
            label="Ringkasan"
            ket="Tampil di kartu harga versi HP. Sesuaikan kalau isi paketnya berubah."
            className="sm:col-span-2"
          >
            <textarea
              name="ringkas"
              rows={3}
              maxLength={400}
              defaultValue={paket.ringkas}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Batas tamu" ket="Kosongkan kalau tanpa batas.">
            <input
              name="batas_tamu"
              type="number"
              min={1}
              defaultValue={paket.batas_tamu ?? ""}
              className={KOLOM}
            />
          </Kolom>
          {ANGKA.map(([nama, label, min, max, bawaan]) => (
            <Kolom key={nama} label={label}>
              <input
                name={nama}
                type="number"
                required
                min={min}
                max={max}
                defaultValue={paket[nama] ?? bawaan}
                className={KOLOM}
              />
            </Kolom>
          ))}
          <div className="sm:col-span-2">
            {PILIHAN.map(([nama, label]) => (
              <Centang
                key={nama}
                nama={nama}
                label={label}
                defaultChecked={paket[nama]}
              />
            ))}
          </div>
        </div>
      </FormAksi>
    </Jendela>
  );
}

export default function Paket({ paket }) {
  const [dibuka, setDibuka] = useState(null);
  const ada = paket.filter((p) => !p.dihapus_pada);
  return (
    <>
      <Kepala
        judul="Paket dan harga"
        aksi={
          <button
            type="button"
            onClick={() => setDibuka({})}
            className={gayaTombol("utama")}
          >
            Tambah paket
          </button>
        }
      >
        Langsung tampil di tabel harga website. Pesanan yang sudah masuk tetap
        memakai harga dan masa tayang lamanya.
      </Kepala>
      <ul className="border-t border-garis">
        {ada.map((p) => (
          <li
            key={p.id}
            className={`grid gap-x-10 gap-y-3 border-b border-garis py-6 lg:grid-cols-[1fr_1.5fr_auto] ${p.aktif ? "" : "text-redup"}`}
          >
            <div>
              <h2 className="text-xl font-bold tracking-[-0.02em]">
                {p.nama}
                {!p.aktif && <span className="font-normal"> (nonaktif)</span>}
              </h2>
              <p className="text-2xl font-extrabold tracking-[-0.03em]">
                {rupiah(p.harga)}
              </p>
              {p.utama && (
                <p className="text-sm font-semibold text-ceri">Paket andalan</p>
              )}
            </div>
            <dl className="grid gap-x-8 text-sm sm:grid-cols-2">
              {fiturPaket([p])
                .filter((f) => f.nilai[0])
                .map((f) => (
                  <div key={f.nama} className="flex justify-between gap-3 py-1">
                    <dt className="text-redup">{f.nama}</dt>
                    <dd className="text-right font-semibold">{f.nilai[0]}</dd>
                  </div>
                ))}
            </dl>
            <div className="flex flex-wrap items-center gap-x-5 self-start lg:flex-col lg:items-end">
              <button
                type="button"
                onClick={() => setDibuka(p)}
                aria-label={`Ubah paket ${p.nama}`}
                className={gayaTombol("teks")}
              >
                Ubah
              </button>
              <TombolAksi
                aksi={aturPaket}
                data={{
                  id: p.id,
                  tindakan: p.aktif ? "nonaktifkan" : "aktifkan",
                }}
                gaya="teks"
              >
                {p.aktif ? "Nonaktifkan" : "Aktifkan"}
              </TombolAksi>
              <TombolAksi
                aksi={aturPaket}
                data={{ id: p.id, tindakan: "hapus" }}
                gaya="teks"
                yakin={`Hapus paket ${p.nama} dari daftar? Pesanan lama tidak berubah.`}
              >
                Hapus
              </TombolAksi>
            </div>
          </li>
        ))}
      </ul>
      <Dihapus daftar={paket.filter((p) => p.dihapus_pada)} aksi={aturPaket} />
      {dibuka && <FormPaket paket={dibuka} onTutup={() => setDibuka(null)} />}
    </>
  );
}
