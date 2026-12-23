"use client";

import { useState } from "react";
import { HargaCoret } from "@/components/HargaTema";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { hargaPromo, tulisCakupan, tulisPotongan } from "@/lib/harga";
import { uraiTanggal } from "@/lib/tanggal";
import { Kepala, Kosong } from "./Bagian";
import { Centang, FormAksi, Jendela, Kolom } from "./Formulir";
import TombolIkon from "./TombolIkon";
import TombolTambah from "./TombolTambah";
import { aturPromo, simpanPromo } from "./aksi";
import { DAFTAR, KOLOM } from "./gaya";

const NAMA = [
  "Natal",
  "Tahun Baru",
  "Ramadan",
  "Idulfitri",
  "Iduladha",
  "Kemerdekaan",
];
const JENIS = {
  persen: ["Potongan persen", "Potongan (%)", "20"],
  potongan: ["Potongan rupiah", "Potongan (rupiah)", "25000"],
  harga: ["Harga jadi", "Harga setelah promo (rupiah)", "99000"],
};
const LINGKUP = {
  semua: "Semua tema",
  kelas: "Kelas tertentu",
  tema: "Tema tertentu",
};

const keadaan = (p, hari) =>
  !p.aktif
    ? ["Dimatikan", "bg-kabut text-redup"]
    : p.selesai < hari
      ? ["Sudah selesai", "bg-kabut text-redup"]
      : p.mulai > hari
        ? ["Akan datang", "bg-kuning-muda text-kuning-tua"]
        : ["Sedang jalan", "bg-hijau-muda text-hijau-gelap"];

function FormPromo({ p, kelas, tema, hari, onTutup }) {
  const [nama, setNama] = useState(p.nama ?? "");
  const [jenis, setJenis] = useState(p.jenis ?? "persen");
  const [nilai, setNilai] = useState(String(p.nilai ?? ""));
  const [lingkup, setLingkup] = useState(p.lingkup ?? "semua");
  const [sasaran, setSasaran] = useState(p.sasaran ?? []);
  const [mulai, setMulai] = useState(p.mulai ?? hari);
  const pilihanSasaran = lingkup === "kelas" ? kelas : tema;
  const kena = kelas.filter(
    (k) =>
      lingkup === "semua" ||
      (lingkup === "kelas"
        ? sasaran.includes(k.id)
        : tema.some((t) => sasaran.includes(t.id) && t.paket_id === k.id)),
  );
  return (
    <Jendela judul={p.id ? "Ubah promo" : "Tambah promo"} onTutup={onTutup}>
      <FormAksi
        aksi={simpanPromo}
        tombol="Simpan promo"
        onBerhasil={onTutup}
        className="grid gap-5"
      >
        <input type="hidden" name="id" value={p.id ?? ""} />
        <div>
          <Kolom label="Nama promo">
            <input
              name="nama"
              required
              maxLength={40}
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Pilih di bawah atau tulis sendiri"
              className={KOLOM}
            />
          </Kolom>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {NAMA.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={nama === n}
                onClick={() => setNama(n)}
                className={`min-h-11 max-lg:rounded-full max-lg:border ${pilihan(nama === n)} ${FOKUS}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Kolom label="Jenis">
            <select
              name="jenis"
              value={jenis}
              onChange={(e) => setJenis(e.target.value)}
              className={KOLOM}
            >
              {Object.entries(JENIS).map(([id, [label]]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </Kolom>
          <Kolom label={JENIS[jenis][1]}>
            <input
              name="nilai"
              type="number"
              required
              min={1}
              max={jenis === "persen" ? 90 : 100000000}
              value={nilai}
              onChange={(e) => setNilai(e.target.value)}
              placeholder={JENIS[jenis][2]}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Mulai">
            <input
              name="mulai"
              type="date"
              required
              value={mulai}
              onChange={(e) => setMulai(e.target.value)}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Selesai" ket="Hari terakhir promonya.">
            <input
              name="selesai"
              type="date"
              required
              min={mulai}
              defaultValue={p.selesai}
              className={KOLOM}
            />
          </Kolom>
          <Kolom label="Berlaku untuk" className="sm:col-span-2">
            <select
              name="lingkup"
              value={lingkup}
              onChange={(e) => {
                setLingkup(e.target.value);
                setSasaran([]);
              }}
              className={KOLOM}
            >
              {Object.entries(LINGKUP).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </Kolom>
        </div>
        {lingkup !== "semua" && (
          <fieldset>
            <legend className="font-semibold">
              Pilih {lingkup === "kelas" ? "kelasnya" : "temanya"}
            </legend>
            <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
              {pilihanSasaran.map((x) => (
                <Centang
                  key={x.id}
                  nama="sasaran"
                  label={x.nama}
                  value={x.id}
                  checked={sasaran.includes(x.id)}
                  onChange={(e) =>
                    setSasaran(
                      e.target.checked
                        ? [...sasaran, x.id]
                        : sasaran.filter((y) => y !== x.id),
                    )
                  }
                />
              ))}
            </div>
          </fieldset>
        )}
        {Number(nilai) > 0 && kena.length > 0 && (
          <div className="rounded bg-kabut p-4 max-lg:rounded-xl">
            <p className="mb-1.5 font-semibold">Harganya jadi</p>
            <dl>
              {kena.map((k) => (
                <div key={k.id} className="flex justify-between gap-4 py-1">
                  <dt>{k.nama}</dt>
                  <dd>
                    <HargaCoret
                      normal={k.harga}
                      harga={hargaPromo(k.harga, {
                        jenis,
                        nilai: Number(nilai),
                      })}
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Kolom
            label="Kode promo"
            ket="Kosongkan supaya berlaku otomatis untuk semua orang."
          >
            <input
              name="kode"
              maxLength={20}
              autoComplete="off"
              autoCapitalize="characters"
              defaultValue={p.kode ?? ""}
              placeholder="NATAL20"
              className={`${KOLOM} uppercase placeholder:normal-case`}
            />
          </Kolom>
          <Kolom label="Batas pemakaian" ket="Kosongkan kalau tanpa batas.">
            <input
              name="kuota"
              type="number"
              min={1}
              defaultValue={p.kuota ?? ""}
              placeholder="50"
              className={KOLOM}
            />
          </Kolom>
        </div>
        <Centang
          nama="aktif"
          label="Aktifkan promo ini"
          defaultChecked={p.aktif ?? true}
        />
      </FormAksi>
    </Jendela>
  );
}

export default function Promo({ promo, kelas, tema, hari }) {
  const [dibuka, setDibuka] = useState(null);
  return (
    <>
      <Kepala
        judul="Promo"
        aksi={<TombolTambah apa="promo" onClick={() => setDibuka({})} />}
      >
        Mulai dan selesai sendiri sesuai tanggalnya. Kalau ada beberapa promo,
        pelanggan otomatis mendapat yang paling murah.
      </Kepala>
      {promo.length === 0 && (
        <Kosong>
          Belum ada promo. Tekan Tambah untuk membuat yang pertama.
        </Kosong>
      )}
      <ul className={promo.length ? DAFTAR : ""}>
        {promo.map((p) => {
          const [status, kelasStatus] = keadaan(p, hari);
          return (
            <li
              key={p.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-garis py-4"
            >
              <div className="mr-auto min-w-0">
                <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-bold">
                  {p.nama}
                  <span
                    className={`rounded px-2 py-0.5 text-sm font-semibold ${kelasStatus}`}
                  >
                    {status}
                  </span>
                </h2>
                <p>
                  <span className="inline-block first-letter:uppercase">
                    {tulisPotongan(p)}
                  </span>{" "}
                  untuk {tulisCakupan(p, kelas, tema)}
                </p>
                <p className="text-sm text-redup">
                  {uraiTanggal(p.mulai).pendek} sampai{" "}
                  {uraiTanggal(p.selesai).pendek}
                  {p.kode && `, kode ${p.kode}`}, dipakai {p.dipakai}
                  {p.kuota ? ` dari ${p.kuota}` : ""} kali
                </p>
              </div>
              <TombolIkon
                nama={`promo ${p.nama}`}
                id={p.id}
                aktif={p.aktif}
                aksi={aturPromo}
                onUbah={() => setDibuka(p)}
                yakinHapus={`Hapus promo ${p.nama}? Pesanan yang sudah lunas tidak berubah.`}
                className="-ml-2.5"
              />
            </li>
          );
        })}
      </ul>
      {dibuka && (
        <FormPromo
          p={dibuka}
          kelas={kelas}
          tema={tema}
          hari={hari}
          onTutup={() => setDibuka(null)}
        />
      )}
    </>
  );
}
