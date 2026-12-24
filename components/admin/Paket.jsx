"use client";

import { useState } from "react";
import { fiturPaket, rupiah } from "@/lib/paket";
import { Kepala } from "./Bagian";
import { Centang, FormAksi, Jendela, Kolom } from "./Formulir";
import { DAFTAR, KOLOM } from "./gaya";
import { Dihapus } from "./Tema";
import TombolIkon from "./TombolIkon";
import TombolTambah from "./TombolTambah";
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
  ["rekabooth", "RekaBooth sudah termasuk"],
  ["utama", "Tandai sebagai kelas andalan"],
];

function FormPaket({ paket, onTutup }) {
  return (
    <Jendela
      judul={paket.id ? `Ubah kelas ${paket.nama}` : "Tambah kelas"}
      onTutup={onTutup}
    >
      <FormAksi aksi={simpanPaket} tombol="Simpan kelas" onBerhasil={onTutup}>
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
              placeholder="100000"
              className={KOLOM}
            />
          </Kolom>
          <Kolom
            label="Ringkasan"
            ket="Tampil di kartu harga versi HP. Sesuaikan kalau isi kelasnya berubah."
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

export default function Paket({ paket, jumlah }) {
  const [dibuka, setDibuka] = useState(null);
  const ada = paket.filter((p) => !p.dihapus_pada);
  return (
    <>
      <Kepala
        judul="Kelas dan harga"
        aksi={<TombolTambah apa="kelas" onClick={() => setDibuka({})} />}
      >
        Harga undangan mengikuti kelas temanya. Kelas tiap tema dipilih di menu
        Tema. Pesanan yang sudah masuk tetap memakai harga lamanya.
      </Kepala>
      <ul className={DAFTAR}>
        {ada.map((p) => (
          <li
            key={p.id}
            className={`grid grid-cols-[1fr_auto] gap-x-3 gap-y-3 border-b border-garis py-5 lg:gap-x-10 lg:py-6 lg:grid-cols-[1fr_1.5fr_auto] ${p.aktif ? "" : "text-redup"}`}
          >
            <div>
              <h2 className="text-xl font-bold tracking-[-0.02em]">
                {p.nama}
                {!p.aktif && <span className="font-normal"> (nonaktif)</span>}
              </h2>
              <p className="text-2xl font-extrabold tracking-[-0.03em]">
                {rupiah(p.harga)}
              </p>
              <p className="text-sm text-redup">{jumlah[p.id] ?? 0} tema</p>
              {p.utama && (
                <p className="text-sm font-semibold text-ceri">Kelas andalan</p>
              )}
            </div>
            <dl className="grid gap-x-8 text-sm max-lg:order-3 max-lg:col-span-2 sm:grid-cols-2">
              {fiturPaket([p])
                .filter((f) => f.nilai[0])
                .map((f) => (
                  <div key={f.nama} className="flex justify-between gap-3 py-1">
                    <dt className="text-redup">{f.nama}</dt>
                    <dd className="text-right font-semibold">{f.nilai[0]}</dd>
                  </div>
                ))}
            </dl>
            <div className="max-lg:order-2">
              <TombolIkon
                nama={p.nama}
                id={p.id}
                aktif={p.aktif}
                aksi={aturPaket}
                onUbah={() => setDibuka(p)}
                yakinHapus={`Hapus kelas ${p.nama} dari daftar? Pesanan lama tidak berubah.`}
                className="-mr-2.5"
              />
            </div>
          </li>
        ))}
      </ul>
      <Dihapus daftar={paket.filter((p) => p.dihapus_pada)} aksi={aturPaket} />
      {dibuka && <FormPaket paket={dibuka} onTutup={() => setDibuka(null)} />}
    </>
  );
}
