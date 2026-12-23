"use client";

import { useState } from "react";
import { LabelKelas } from "@/components/HargaTema";
import Sampul from "@/components/landing/Sampul";
import { FOKUS, pilihan } from "@/components/landing/gaya";
import { CONTOH } from "@/lib/contoh";
import { Kepala, Kosong } from "./Bagian";
import FormTema from "./FormTema";
import { FormAksi, Jendela, Kolom, TombolAksi } from "./Formulir";
import TombolIkon from "./TombolIkon";
import TombolTambah from "./TombolTambah";
import { aturTema, ubahJenis } from "./aksi";
import { DAFTAR, KOLOM, gayaTombol } from "./gaya";

const SEMUA = "Semua";

function Template({ t, kelas, statistik, onUbah }) {
  const s = statistik.find((x) => x.tema_id === t.id);
  return (
    <li className="flex flex-col max-lg:overflow-hidden max-lg:rounded-2xl max-lg:bg-white">
      <button
        type="button"
        onClick={onUbah}
        aria-label={`Ubah template ${t.nama}`}
        className={`relative block w-full cursor-pointer text-left ${FOKUS}`}
      >
        <span className={`block ${t.aktif ? "" : "opacity-45 grayscale"}`}>
          <Sampul
            tema={t.tampil}
            lubang={t.gelap}
            wanita={CONTOH.wanita.panggilan}
            pria={CONTOH.pria.panggilan}
            tanggal={CONTOH.tanggal}
          />
        </span>
        {!t.aktif && (
          <span className="absolute top-2 left-2 rounded bg-tinta px-2 py-1 text-sm font-semibold text-white">
            Nonaktif
          </span>
        )}
        {t.aktif && !t.siap && (
          <span className="absolute top-2 left-2 rounded bg-kuning px-2 py-1 text-sm font-semibold">
            Baru sampul
          </span>
        )}
      </button>
      <div className="flex flex-1 flex-col justify-between max-lg:p-1 max-lg:pt-3 lg:mt-3">
        <div className="max-lg:px-2.5">
          <h2 className="text-lg leading-snug font-bold tracking-[-0.02em] max-lg:text-base">
            {t.nama}
          </h2>
          <p className="text-sm text-redup">{t.asal || t.kategori}</p>
          {kelas && <LabelKelas kelas={kelas} className="my-1" />}
          <p className="text-sm text-redup">{s?.undangan ?? 0} undangan</p>
        </div>
        <TombolIkon
          nama={t.nama}
          id={t.id}
          aktif={t.aktif}
          aksi={aturTema}
          onUbah={onUbah}
          lihat={t.aktif && `/demo/${t.id}`}
          labelLihat="Lihat demo"
          yakinHapus={`Hapus template ${t.nama} dari daftar? Undangan yang sudah memakainya tetap jalan.`}
          className="mt-1.5 justify-between lg:-ml-2.5 lg:justify-start"
        />
      </div>
    </li>
  );
}

function FormJenis({ nama, onTutup, onBerhasil }) {
  const [baru, setBaru] = useState(nama);
  return (
    <Jendela judul="Ubah nama jenis" onTutup={onTutup}>
      <FormAksi
        aksi={ubahJenis}
        tombol="Simpan nama"
        onBerhasil={() => onBerhasil(baru.trim())}
      >
        <input type="hidden" name="lama" value={nama} />
        <Kolom
          label="Nama jenis"
          ket="Berlaku untuk semua template di jenis ini."
        >
          <input
            name="baru"
            required
            maxLength={40}
            value={baru}
            onChange={(e) => setBaru(e.target.value)}
            className={KOLOM}
          />
        </Kolom>
      </FormAksi>
    </Jendela>
  );
}

export default function Tema({ tema, kelas, lagu, statistik, alamatFoto }) {
  const [dibuka, setDibuka] = useState(null);
  const [saring, setSaring] = useState(SEMUA);
  const [ubahNama, setUbahNama] = useState(false);
  const ada = tema.filter((t) => !t.dihapus_pada);
  const jenis = [...new Set(ada.map((t) => t.kategori))];
  // Jenis yang template terakhirnya dihapus kembali ke Semua
  const terpilih = jenis.includes(saring) ? saring : SEMUA;
  const tampil =
    terpilih === SEMUA ? ada : ada.filter((t) => t.kategori === terpilih);
  const jumlah = (j) =>
    j === SEMUA ? ada.length : ada.filter((t) => t.kategori === j).length;

  return (
    <>
      <Kepala
        judul={`${jenis.length} jenis tema, ${ada.length} template`}
        aksi={
          <TombolTambah
            apa="template"
            onClick={() =>
              setDibuka(terpilih === SEMUA ? {} : { kategori: terpilih })
            }
          />
        }
      />
      <div
        role="group"
        aria-label="Saring jenis tema"
        className="-mx-4 mb-5 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0"
      >
        {[SEMUA, ...jenis].map((j) => (
          <button
            key={j}
            type="button"
            aria-pressed={terpilih === j}
            onClick={() => setSaring(j)}
            className={`min-h-11 shrink-0 max-lg:rounded-full max-lg:border ${pilihan(terpilih === j)} ${FOKUS}`}
          >
            {j} ({jumlah(j)})
          </button>
        ))}
      </div>
      {terpilih !== SEMUA && (
        <button
          type="button"
          onClick={() => setUbahNama(true)}
          className={`-mt-2 mb-4 ${gayaTombol("teks")}`}
        >
          Ubah nama jenis {terpilih}
        </button>
      )}
      {ada.length === 0 && <Kosong>Belum ada template.</Kosong>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-x-5 lg:gap-y-9 xl:grid-cols-4">
        {tampil.map((t) => (
          <Template
            key={t.id}
            t={t}
            kelas={kelas.find((k) => k.id === t.paket_id)}
            statistik={statistik}
            onUbah={() => setDibuka(t)}
          />
        ))}
      </ul>
      <Dihapus daftar={tema.filter((t) => t.dihapus_pada)} aksi={aturTema} />
      {dibuka && (
        <FormTema
          tema={dibuka}
          kelas={kelas.filter(
            (k) => (k.aktif && !k.dihapus_pada) || k.id === dibuka.paket_id,
          )}
          lagu={lagu}
          jenis={jenis}
          alamatFoto={alamatFoto}
          onTutup={() => setDibuka(null)}
        />
      )}
      {ubahNama && (
        <FormJenis
          nama={terpilih}
          onTutup={() => setUbahNama(false)}
          onBerhasil={(baru) => {
            setSaring(baru);
            setUbahNama(false);
          }}
        />
      )}
    </>
  );
}

export function Dihapus({ daftar, aksi }) {
  if (!daftar.length) return null;
  return (
    <section className="mt-12">
      <h2 className="mb-2 text-xl font-bold tracking-[-0.02em]">
        Sudah dihapus
      </h2>
      <ul className={DAFTAR}>
        {daftar.map((d) => (
          <li
            key={d.id}
            className="flex flex-wrap items-center justify-between gap-x-5 border-b border-garis py-2"
          >
            <span className="font-semibold">{d.nama}</span>
            <TombolAksi
              aksi={aksi}
              data={{ id: d.id, tindakan: "pulihkan" }}
              gaya="teks"
            >
              Pulihkan
            </TombolAksi>
          </li>
        ))}
      </ul>
    </section>
  );
}
